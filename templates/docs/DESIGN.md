# Design

## Visual language

{{DESIGN_DIRECTION}}

Keep the visual direction consistent across screens. Use theme tokens and CSS variables from the existing stylesheet rather than scattering raw values through components. Style with Tailwind utilities directly in TSX and compose conditional classes with `cn()`. Do not add or extend `.css` files or rules unless the user explicitly requests CSS for that case and approves the reason. Animations use Motion (`motion/react`); a vanilla CSS animation requires an explicit user choice.

## Composition

- Reuse shared primitives and components before adding another one. Check for equivalent components and existing tokens first. Route or feature-specific compositions stay with their owner.
- Every control must support a real user action. Keep labels in the product language and consistent with existing copy. Avoid duplicate controls, filler text and decorative badges.
- Handle loading, empty, error, disabled, stale and recovery states when they apply. Keep static chrome and headings visible while data-dependent content loads. Reserve image geometry with placeholders and avoid whole-screen loaders for independent sections.
- Show pending state on the initiating control without changing its dimensions or blocking unrelated interactions. Preserve form input after a rejected request and present actionable validation errors near their fields.
- Prefer immediate optimistic feedback for predictable, reversible interactions. Reconcile with the authoritative response and restore the previous state on failure. Use one visible confirmation: inline when the result has a local surface, a toast when no suitable surface exists.
- Support keyboard focus, accessible labels, dialog semantics and input affordances. Preserve existing focus-visible styles and forced-colors behavior. Account for touch and keyboard use.
- Display errors and not-found states through the normal application shell. Ask about ambiguous visual decisions before implementing them.
- Verify significant UI changes in a browser at relevant sizes. Use screenshots only when they help verify changed behavior. Do not claim visual verification from a successful build.
