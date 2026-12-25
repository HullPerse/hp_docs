export type TemplateVars = Record<string, string | boolean>;

const TOKEN_PATTERN = /\{\{([A-Z][A-Z0-9_]*)\}\}/g;
const OPEN_PATTERN = /\{\{(#if|#unless)\s+([A-Za-z][A-Za-z0-9_]*)\}\}/;

function findBlockEnd(source: string, start: number): { elseStart: number | null; endStart: number; endAfter: number } {
  const tagPattern = /\{\{(#if\s+[A-Za-z][A-Za-z0-9_]*|#unless\s+[A-Za-z][A-Za-z0-9_]*|\/(?:if|unless)|else)\}\}/g;
  tagPattern.lastIndex = start;

  let depth = 1;
  let elseStart: number | null = null;
  let match = tagPattern.exec(source);

  while (match) {
    const tag = match[1];
    if (tag.startsWith("#if") || tag.startsWith("#unless")) {
      depth += 1;
    } else if (tag === "/if" || tag === "/unless") {
      depth -= 1;
      if (depth === 0) {
        return { elseStart, endStart: match.index, endAfter: match.index + match[0].length };
      }
    } else if (tag === "else" && depth === 1) {
      elseStart = match.index;
    }
    match = tagPattern.exec(source);
  }

  throw new Error("Unclosed template condition");
}

function renderBlock(condition: boolean, body: string, alternate: string, vars: TemplateVars): string {
  const chosen = condition ? body : alternate;
  return renderSegment(chosen, vars);
}

function renderSegment(source: string, vars: TemplateVars): string {
  let output = "";
  let cursor = 0;

  while (cursor < source.length) {
    const rest = source.slice(cursor);
    const open = OPEN_PATTERN.exec(rest);
    if (!open) {
      output += rest;
      break;
    }

    const openStart = cursor + open.index;
    const openAfter = openStart + open[0].length;
    output += source.slice(cursor, openStart);

    const block = findBlockEnd(source, openAfter);
    const bodyEnd = block.elseStart ?? block.endStart;
    const body = source.slice(openAfter, bodyEnd);
    const alternate = block.elseStart === null ? "" : source.slice(block.elseStart + 8, block.endStart);
    const rawValue = vars[open[2]];
    if (typeof rawValue !== "boolean") throw new Error(`Unknown template condition: ${open[2]}`);
    const condition = open[1] === "#if" ? rawValue : !rawValue;

    output += renderBlock(condition, body, alternate, vars);
    cursor = block.endAfter;
  }

  return output;
}

export function renderTemplate(template: string, vars: TemplateVars): string {
  const expanded = renderSegment(template, vars);

  const rendered = expanded.replace(TOKEN_PATTERN, (_match, name: string) => {
    const value = vars[name];
    if (typeof value !== "string") throw new Error(`Unknown template token: ${name}`);
    return value;
  });

  return rendered.replace(/\n{3,}/g, "\n\n");
}
