import { emitKeypressEvents } from "node:readline";
import { stdin, stdout } from "node:process";

export class PromptCancelledError extends Error {
  constructor() {
    super("Prompt cancelled");
    this.name = "PromptCancelledError";
  }
}

interface KeyPress {
  name?: string;
  ctrl?: boolean;
}

interface KeyEvent {
  key: KeyPress;
  str: string;
}

export interface SelectOption<T> {
  value: T;
  label: string;
  description?: string;
}

export interface SelectInput<T> {
  message: string;
  options: readonly SelectOption<T>[];
  initialValue?: T;
}

export interface MultiSelectInput<T> {
  message: string;
  options: readonly SelectOption<T>[];
  initialValues?: readonly T[];
  validate?: (values: readonly T[]) => string | null;
}

interface KeyReader {
  next(): Promise<KeyEvent>;
  dispose(): void;
}

interface FrameRenderer {
  update(lines: string[]): void;
  clear(): void;
  dispose(): void;
}

interface FrameOptions {
  useColor: boolean;
  useAnsi: boolean;
}

const frameOptions: FrameOptions = {
  useColor: Boolean(stdout.isTTY) && !process.env.NO_COLOR,
  useAnsi: Boolean(stdout.isTTY),
};

function style(code: string, value: string): string {
  return frameOptions.useColor ? `\x1b[${code}m${value}\x1b[0m` : value;
}

function writeAnswer(message: string, value: string): void {
  stdout.write(`${style("2", "?")} ${message}: ${style("36", value)}\n`);
}

function createRenderer(): FrameRenderer {
  let lineCount = 0;
  let cursorHidden = false;

  return {
    update(lines) {
      if (!frameOptions.useAnsi) return;
      if (!cursorHidden) {
        stdout.write("\x1b[?25l");
        cursorHidden = true;
      }
      const prefix = lineCount > 0 ? `\x1b[${lineCount}A\r\x1b[J` : "\r\x1b[J";
      stdout.write(`${prefix}${lines.join("\n")}\n`);
      lineCount = lines.length;
    },
    clear() {
      if (frameOptions.useAnsi && lineCount > 0) {
        stdout.write(`\x1b[${lineCount}A\r\x1b[J`);
      }
      lineCount = 0;
    },
    dispose() {
      if (cursorHidden) {
        stdout.write("\x1b[?25h");
        cursorHidden = false;
      }
    },
  };
}

function createKeyReader(): KeyReader {
  const queued: KeyEvent[] = [];
  let waiter: ((event: KeyEvent) => void) | null = null;
  let disposed = false;

  const wasRaw = stdin.isRaw;
  const canSetRaw = Boolean(stdin.isTTY && typeof stdin.setRawMode === "function");
  if (canSetRaw) stdin.setRawMode(true);
  emitKeypressEvents(stdin);

  const deliver = (event: KeyEvent) => {
    if (waiter) {
      const resolve = waiter;
      waiter = null;
      resolve(event);
      return;
    }
    queued.push(event);
  };

  const onKeypress = (str: string, key?: KeyPress) => {
    const press = key ?? { name: str };
    if (press.ctrl && press.name === "c") {
      deliver({ key: { name: "cancel" }, str });
      return;
    }
    deliver({ key: press, str });
  };

  stdin.on("keypress", onKeypress);
  stdin.resume();

  return {
    next() {
      const pending = queued.shift();
      if (pending) return Promise.resolve(pending);
      return new Promise<KeyEvent>((resolve) => {
        waiter = resolve;
      });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stdin.off("keypress", onKeypress);
      if (canSetRaw) stdin.setRawMode(Boolean(wasRaw));
      stdin.pause();
    },
  };
}

function renderOptions<T>(
  message: string,
  options: readonly SelectOption<T>[],
  index: number,
  multi: boolean,
  selected: ReadonlySet<T> | null,
  hint: string,
  error: string | null,
): string[] {
  const lines = [style("1", `? ${message}`)];
  options.forEach((option, optionIndex) => {
    const focused = optionIndex === index;
    const pointer = focused ? style("36;1", ">") : " ";
    const checkbox = multi ? (selected?.has(option.value) ? style("32", "[x]") : "[ ]") : "";
    const label = focused ? style("36;1", option.label) : option.label;
    const description = option.description ? `  ${style("2", option.description)}` : "";
    const prefix = checkbox ? `${checkbox} ` : "";
    lines.push(`  ${pointer} ${prefix}${label}${description}`);
  });
  lines.push(`  ${style("2", hint)}`);
  if (error) lines.push(`  ${style("31", error)}`);
  return lines;
}

function isUp(key: KeyPress): boolean {
  return key.name === "up" || key.name === "k";
}

function isDown(key: KeyPress): boolean {
  return key.name === "down" || key.name === "j";
}

function isConfirm(key: KeyPress, str: string): boolean {
  return key.name === "return" || key.name === "enter" || key.name === "space" || str === " ";
}

export async function selectOption<T>(input: SelectInput<T>): Promise<T> {
  if (input.options.length === 0) throw new Error("selectOption requires at least one option");

  const initialIndex = input.options.findIndex((option) => option.value === input.initialValue);
  let index = initialIndex >= 0 ? initialIndex : 0;
  const renderer = createRenderer();
  const reader = createKeyReader();
  const hint = "Up/Down move, Enter select";

  const draw = () => {
    renderer.update(renderOptions(input.message, input.options, index, false, null, hint, null));
  };

  try {
    draw();
    while (true) {
      const event = await reader.next();
      const name = event.key.name;
      if (name === "cancel") throw new PromptCancelledError();
      if (isUp(event.key)) {
        index = (index - 1 + input.options.length) % input.options.length;
        draw();
        continue;
      }
      if (isDown(event.key)) {
        index = (index + 1) % input.options.length;
        draw();
        continue;
      }
      if (isConfirm(event.key, event.str)) {
        const choice = input.options[index];
        if (!choice) continue;
        renderer.clear();
        writeAnswer(input.message, choice.label);
        return choice.value;
      }
    }
  } catch (error) {
    renderer.clear();
    throw error;
  } finally {
    reader.dispose();
    renderer.dispose();
  }
}

export async function selectMany<T>(input: MultiSelectInput<T>): Promise<T[]> {
  if (input.options.length === 0) throw new Error("selectMany requires at least one option");

  const selected = new Set<T>(input.initialValues ?? []);
  const initialIndex = input.options.findIndex((option) => selected.has(option.value));
  let index = initialIndex >= 0 ? initialIndex : 0;
  let error: string | null = null;
  const renderer = createRenderer();
  const reader = createKeyReader();
  const hint = "Up/Down move, Space toggle, Enter confirm";

  const draw = () => {
    renderer.update(renderOptions(input.message, input.options, index, true, selected, hint, error));
  };

  const selectedValues = (): T[] =>
    input.options.filter((option) => selected.has(option.value)).map((option) => option.value);

  try {
    draw();
    while (true) {
      const event = await reader.next();
      const name = event.key.name;
      if (name === "cancel") throw new PromptCancelledError();
      if (isUp(event.key)) {
        index = (index - 1 + input.options.length) % input.options.length;
        error = null;
        draw();
        continue;
      }
      if (isDown(event.key)) {
        index = (index + 1) % input.options.length;
        error = null;
        draw();
        continue;
      }
      if (name === "space" || event.str === " ") {
        const option = input.options[index];
        if (!option) continue;
        if (selected.has(option.value)) selected.delete(option.value);
        else selected.add(option.value);
        error = null;
        draw();
        continue;
      }
      if (name === "return" || name === "enter") {
        const values = selectedValues();
        const validation = input.validate?.(values) ?? null;
        if (validation) {
          error = validation;
          draw();
          continue;
        }
        const labels = input.options
          .filter((option) => selected.has(option.value))
          .map((option) => option.label);
        renderer.clear();
        writeAnswer(input.message, labels.length > 0 ? labels.join(", ") : "none");
        return values;
      }
    }
  } catch (caught) {
    renderer.clear();
    throw caught;
  } finally {
    reader.dispose();
    renderer.dispose();
  }
}
