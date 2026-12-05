---
name: ui-conventions
description: Use when building or changing a page, layout, shared primitive, or domain UI component.
---

# UI conventions

1. Read the [component standard](references/code-standard.md) and choose the appropriate domain, primitive, layout, or shared component directory.
2. Reuse shadcn/ui primitives and existing patterns. Use Tailwind utilities, `cn()` for conditional classes, and `cva` for visual variants.
3. Verify accessible names and labels, keyboard operation, and visible focus. Check the layout at narrow and wide widths and in light and dark mode.
4. Run `pnpm verify`.
