# React Development Instructions

## Component Guidelines

### Functional Components
- Use functional components with hooks instead of class components
- Prefer arrow function syntax for component definitions
- Use TypeScript interfaces for props when possible

### Hooks Usage
- Use `useState` for local component state
- Use `useEffect` for side effects and lifecycle management
- Use `useCallback` and `useMemo` for performance optimization when needed
- Create custom hooks for reusable logic

### Component Structure
```jsx
const ComponentName = ({ prop1, prop2 }) => {
  // Hooks
  const [state, setState] = useState(initialValue);
  
  // Effects
  useEffect(() => {
    // Effect logic
  }, [dependencies]);
  
  // Event handlers
  const handleEvent = useCallback(() => {
    // Handler logic
  }, [dependencies]);
  
  // Render
  return (
    <div>
      {/* JSX content */}
    </div>
  );
};
```

### File Organization
- One component per file
- Use descriptive file names in kebab-case
- Group related components in directories
- Export components using named exports

### State Management
- Keep state as close to where it's used as possible
- Lift state up only when necessary
- Use Context API for global state that doesn't change frequently
- Consider using reducers for complex state logic

### Performance
- Use React.memo() for components that render frequently with the same props
- Implement proper key props for list items
- Avoid creating objects/functions in render unless necessary

### Error Handling
- Use Error Boundaries for catching JavaScript errors
- Implement proper loading and error states
- Provide meaningful error messages to users

### Accessibility
- Use semantic HTML elements
- Include proper ARIA attributes
- Ensure keyboard navigation works
- Provide alt text for images

## Best Practices

1. **Props Validation**: Use PropTypes or TypeScript for prop validation
2. **Conditional Rendering**: Use logical operators or ternary operators appropriately
3. **Event Handling**: Use arrow functions or useCallback to avoid unnecessary re-renders
4. **Styling**: Prefer CSS modules or styled-components over inline styles
5. **Testing**: Write unit tests for components using React Testing Library
