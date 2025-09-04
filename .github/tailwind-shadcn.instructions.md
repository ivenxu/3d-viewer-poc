---
description: 'Conventions for TailwindCSS + shadcn/ui in a Next.js (App Router) project.'
applyTo:
  - '**/*.{ts,tsx,js,jsx,css,scss,mdx}'
  - 'app/**/*'
  - 'components/**/*'
---

# TailwindCSS + shadcn/ui Instructions

## Principles
- Prefer **composition over customization**: use shadcn/ui primitives and extend via className variants (CVA) instead of bespoke components.
- Keep **styling in Tailwind classes**, not inline styles, unless absolutely necessary.
- Ensure **accessibility** (focus states, ARIA, labels) and **keyboard support** for interactive components.

## Project Conventions
- Use **Tailwind** for layout/spacing/typography; avoid custom CSS unless a utility can’t express it.
- Co-locate component styles: `components/{Feature}/Component.tsx`.
- Dark mode: use the project’s theme provider and apply `dark:` utilities; never hard-code colors.

## shadcn/ui Usage
- Always import from `@/components/ui/*` (scaffolded by shadcn).
- When extending components, add a `variant` via **CVA** (class-variance-authority) instead of duplicating.
- Keep components **unopinionated**: accept `className`, forward refs, and spread props.

## Tailwind Patterns
- Use **responsive** and **state** variants: `sm: md: lg: xl:` and `hover: focus-visible: aria-[expanded=true]:`.
- Prefer **semantic spacing** (e.g., `gap-4`, `p-6`) and consistent radii (`rounded-2xl`) and shadows.
- Typography: use CSS variables from the design system; avoid arbitrary hex colors.

## Accessibility
- All controls must have accessible names: `aria-label`, `aria-labelledby`, or visible labels.
- Use `focus-visible` for focus rings. Never remove focus outlines without providing an alternative.
- Ensure color contrast meets WCAG AA.

## Theming
- Use tokens (CSS vars) and the theme provider. Avoid hard-coded `text-gray-500` where tokens exist.
- Support dark mode with `dark:` classes and test both themes.

## Motion
- Favor **subtle, purpose-driven** transitions. Respect `@media (prefers-reduced-motion: reduce)`.

## Performance
- Avoid unnecessary re-renders; memoize heavy children.
- Don’t overuse long class strings; extract shared patterns to reusable components.
- Load icons from `lucide-react`; tree-shake imports.

## Testing
- Snapshot critical UI states.
- Use Testing Library queries by role/label for a11y correctness.

## Anti-Patterns (Avoid)
- Inline styles for layout/spacing.
- Nesting shadcn components to hack spacing—compose with wrappers and `gap-*` instead.
- Arbitrary negative margins when layout can be solved with grid/flex utilities.

## Example (Button Variant with CVA)
```tsx
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-2xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-10 px-4",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
```