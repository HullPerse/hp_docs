# Performance

## Scope

{{PERFORMANCE_SCOPE}}

## Rules for hot paths

- Measure before changing algorithms, transfer strategies, dependencies or worker boundaries for performance reasons. Use representative input sizes, the same environment and the same workload. Report actual BEFORE/AFTER values and artifacts; distinguish hypotheses from measured improvements.
- Preserve input-to-frame latency, coordinate transforms, ordering and undo semantics where the feature owns them. Avoid duplicate work, excess message round trips, unnecessary copies and avoidable allocation in per-sample or per-frame loops.
- Keep worker and async queue ordering, pending request ownership, cancellation and error handling intact. Dispose workers, pending promises, timers, listeners, observers and native resources as applicable. Bound growth by limits, cleanup or backpressure.
- Prefer algorithm and data-flow improvements. Use platform primitives and existing workspace utilities when they fit. Add a worker or cache only for a demonstrated workload; include transfer or copy cost in the tradeoff.
- For large lists and background activity, preserve query invalidation, virtualization and stable render boundaries. Use React Compiler and existing component patterns without speculative memoization.
- Avoid performance claims based solely on a successful build or an informal feel. Repetition and retained-resource counts matter for leak investigations; memory alone is insufficient.

## Resource lifecycle

For every listener, timer, subscription, observer, stream, handle, worker or growing cache, name the owner, the release path and the growth policy. Cancellation must reach detached async work. A resource existing is not a defect; a missing lifecycle, unbounded growth or measured degradation is.

## Cache and data boundaries

{{PERFORMANCE_CACHE_NOTES}}

## Measurement commands

{{PERFORMANCE_COMMANDS}}

Record environment, runtime, workload, method, result, repeatability and caveats for actual measurements. Keep large artifacts in local review folders. Do not run expensive benchmarks without a concrete question.
