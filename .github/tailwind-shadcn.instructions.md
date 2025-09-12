# Tailwind CSS + Shadcn/ui Instructions

## Tailwind CSS Guidelines

### Utility-First Approach
- Use utility classes for styling instead of custom CSS
- Compose complex components using utility classes
- Use Tailwind's design system for consistent spacing, colors, and typography

### Responsive Design
```jsx
// Mobile-first responsive design
<div className="w-full md:w-1/2 lg:w-1/3">
  {/* Content */}
</div>
```

### Color System
- Use Tailwind's color palette consistently
- Prefer semantic color names (e.g., `text-gray-900` instead of `text-black`)
- Use CSS variables for custom colors when needed

### Spacing and Layout
- Use consistent spacing scale (4, 8, 12, 16, 24, 32, etc.)
- Leverage Flexbox and Grid utilities
- Use container classes for proper content width

### Dark Mode Support
```jsx
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  {/* Content */}
</div>
```

## Shadcn/ui Component Guidelines

### Component Usage
- Use shadcn/ui components as base building blocks
- Customize components using className prop for additional styling
- Follow the component API documentation

### Button Component
```jsx
import { Button } from "@/components/ui/button";

<Button variant="default" size="md" onClick={handleClick}>
  Click me
</Button>
```

### Form Components
```jsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input id="email" type="email" placeholder="Enter your email" />
</div>
```

### Dialog/Modal Usage
```jsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>Dialog description</DialogDescription>
    </DialogHeader>
    {/* Dialog content */}
  </DialogContent>
</Dialog>
```

### Component Composition
- Compose complex UI using multiple shadcn/ui components
- Use consistent spacing and alignment
- Follow accessibility guidelines provided by shadcn/ui

## Styling Best Practices

### Class Organization
```jsx
// Group classes logically: layout, spacing, colors, effects
<div className={cn(
  "flex items-center justify-between", // Layout
  "p-4 mb-6", // Spacing
  "bg-white border border-gray-200", // Colors
  "rounded-lg shadow-sm", // Effects
  "hover:shadow-md transition-shadow" // Interactions
)}>
```

### Custom Utilities
- Create custom utilities in `tailwind.config.js` for repeated patterns
- Use `@apply` directive sparingly for complex component styles
- Prefer utility classes over custom CSS

### Performance
- Use PurgeCSS configuration to remove unused styles
- Optimize for production builds
- Consider using Tailwind's JIT mode for development

### Consistency
- Use consistent naming patterns for custom classes
- Follow the project's design system
- Document custom utilities and patterns
