# 🎨 Design System

**Cascade's comprehensive design language and component library**

---

## Table of Contents

1. [Design Principles](#design-principles)
2. [Color System](#color-system)
3. [Typography](#typography)
4. [Spacing System](#spacing-system)
5. [Layout Grid](#layout-grid)
6. [Components](#components)
7. [Shadows & Elevation](#shadows--elevation)
8. [Border Radius](#border-radius)
9. [Animations & Transitions](#animations--transitions)
10. [Icons](#icons)
11. [Dark Mode](#dark-mode)
12. [Accessibility](#accessibility)
13. [Responsive Design](#responsive-design)
14. [Design Tokens](#design-tokens)

---

## Design Principles

### 1. **Clarity First**
Clear, unambiguous UI that helps users complete tasks quickly.

### 2. **Consistency**
Same patterns, same results. Predictable interactions across all views.

### 3. **Efficiency**
Minimize clicks, maximize productivity. Fast workflows for recurring tasks.

### 4. **Accessibility**
WCAG 2.1 AA compliant. Everyone can use Cascade.

### 5. **Responsive**
Works beautifully on any device, from mobile to desktop.

### 6. **Campus-Centric**
Designed specifically for educational institutions.

---

## Color System

### Primary Palette

```css
/* Primary Brand Color - Blue */
--primary-50: #eff6ff;
--primary-100: #dbeafe;
--primary-200: #bfdbfe;
--primary-300: #93c5fd;
--primary-400: #60a5fa;
--primary-500: #3b82f6;  /* Main brand color */
--primary-600: #2563eb;
--primary-700: #1d4ed8;
--primary-800: #1e40af;
--primary-900: #1e3a8a;
--primary-950: #172554;
```

**Usage:**
- **500**: Primary buttons, links, focus states
- **600**: Hover states
- **700**: Active states
- **100-200**: Backgrounds, subtle highlights

### Semantic Colors

```css
/* Success - Green */
--success-50: #f0fdf4;
--success-500: #22c55e;
--success-600: #16a34a;
--success-700: #15803d;

/* Warning - Yellow */
--warning-50: #fffbeb;
--warning-500: #eab308;
--warning-600: #ca8a04;
--warning-700: #a16207;

/* Danger - Red */
--danger-50: #fef2f2;
--danger-500: #ef4444;
--danger-600: #dc2626;
--danger-700: #b91c1c;

/* Info - Cyan */
--info-50: #ecfeff;
--info-500: #06b6d4;
--info-600: #0891b2;
--info-700: #0e7490;
```

**Usage:**
- **Success**: Resolved issues, successful actions
- **Warning**: Pending issues, cautionary messages
- **Danger**: Critical issues, delete actions, errors
- **Info**: Informational messages, tips

### Status Colors

```css
/* Issue Status Colors */
--status-pending: #eab308;     /* Yellow */
--status-investigating: #3b82f6; /* Blue */
--status-in-progress: #8b5cf6;  /* Purple */
--status-resolved: #22c55e;     /* Green */
--status-closed: #6b7280;       /* Gray */
--status-rejected: #ef4444;     /* Red */
```

### Neutral/Gray Scale

```css
/* Gray - For text, borders, backgrounds */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-200: #e5e7eb;
--gray-300: #d1d5db;
--gray-400: #9ca3af;
--gray-500: #6b7280;
--gray-600: #4b5563;
--gray-700: #374151;
--gray-800: #1f2937;
--gray-900: #111827;
--gray-950: #030712;
```

**Usage:**
- **50-100**: Page backgrounds
- **200-300**: Borders, dividers
- **400-500**: Disabled states, placeholders
- **600-700**: Secondary text
- **800-900**: Primary text

### Department Colors

```css
/* Optional: Department-specific accent colors */
--dept-cs: #3b82f6;      /* Computer Science - Blue */
--dept-ee: #eab308;      /* Electrical - Yellow */
--dept-me: #ef4444;      /* Mechanical - Red */
--dept-ce: #22c55e;      /* Civil - Green */
--dept-ec: #8b5cf6;      /* Electronics - Purple */
```

---

## Typography

### Font Family

```css
/* Primary Font Stack */
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 
             'Roboto', 'Helvetica Neue', Arial, sans-serif;

/* Monospace Font (for code) */
--font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', 
             'Monaco', 'Courier New', monospace;
```

**Why Inter?**
- Excellent readability at all sizes
- Wide range of weights
- Open source, free to use
- Optimized for UI design

### Font Sizes

```css
/* Type Scale (1.250 - Major Third) */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
--text-5xl: 3rem;      /* 48px */
```

### Font Weights

```css
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

### Line Heights

```css
--leading-none: 1;
--leading-tight: 1.25;
--leading-snug: 1.375;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
--leading-loose: 2;
```

### Typography Usage

```tsx
// Headings
<h1 className="text-4xl font-bold">Dashboard</h1>
<h2 className="text-3xl font-semibold">Statistics</h2>
<h3 className="text-2xl font-semibold">Recent Issues</h3>
<h4 className="text-xl font-medium">Issue Title</h4>

// Body Text
<p className="text-base leading-normal">Regular paragraph text</p>
<p className="text-sm text-gray-600">Secondary text, metadata</p>
<span className="text-xs text-gray-500">Timestamps, tiny labels</span>

// Emphasis
<strong className="font-semibold">Important text</strong>
<em className="italic">Emphasized text</em>
```

---

## Spacing System

### Base Unit: 4px

All spacing is based on a 4px grid for visual harmony.

```css
--space-0: 0;
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-5: 1.25rem;  /* 20px */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-10: 2.5rem;  /* 40px */
--space-12: 3rem;    /* 48px */
--space-16: 4rem;    /* 64px */
--space-20: 5rem;    /* 80px */
--space-24: 6rem;    /* 96px */
```

### Usage Guidelines

```tsx
// Component Internal Padding
<Card className="p-6">           {/* 24px padding */}
<Button className="px-4 py-2">   {/* 16px horizontal, 8px vertical */}

// Stack Spacing (vertical)
<div className="space-y-4">      {/* 16px between children */}
<div className="space-y-8">      {/* 32px between sections */}

// Inline Spacing (horizontal)
<div className="space-x-2">      {/* 8px between inline elements */}
<div className="gap-4">          {/* 16px gap in flexbox/grid */}

// Margins
<div className="mb-6">           {/* 24px margin bottom */}
<section className="mt-12">      {/* 48px margin top for sections */}
```

---

## Layout Grid

### Container Widths

```css
--container-sm: 640px;
--container-md: 768px;
--container-lg: 1024px;
--container-xl: 1280px;
--container-2xl: 1536px;
```

### Grid System

12-column responsive grid:

```tsx
<div className="grid grid-cols-12 gap-6">
  <div className="col-span-12 md:col-span-8">Main content</div>
  <div className="col-span-12 md:col-span-4">Sidebar</div>
</div>
```

### Breakpoints

```css
/* Mobile First Approach */
sm: 640px   /* Small devices (landscape phones) */
md: 768px   /* Medium devices (tablets) */
lg: 1024px  /* Large devices (desktops) */
xl: 1280px  /* Extra large devices */
2xl: 1536px /* Ultra wide screens */
```

---

## Components

### Buttons

#### Primary Button

```tsx
<button className="
  bg-primary-500 hover:bg-primary-600 active:bg-primary-700
  text-white font-medium
  px-4 py-2
  rounded-lg
  transition-colors duration-200
  focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
  disabled:opacity-50 disabled:cursor-not-allowed
">
  Submit
</button>
```

#### Secondary Button

```tsx
<button className="
  bg-white hover:bg-gray-50 active:bg-gray-100
  text-gray-700
  border border-gray-300
  px-4 py-2
  rounded-lg
  transition-colors duration-200
">
  Cancel
</button>
```

#### Sizes

```tsx
// Small
<Button size="sm" />  /* px-3 py-1.5 text-sm */

// Medium (default)
<Button size="md" />  /* px-4 py-2 text-base */

// Large
<Button size="lg" />  /* px-6 py-3 text-lg */
```

### Cards

```tsx
<div className="
  bg-white
  border border-gray-200
  rounded-lg
  shadow-sm
  p-6
  hover:shadow-md
  transition-shadow duration-200
">
  <h3 className="text-lg font-semibold mb-2">Card Title</h3>
  <p className="text-gray-600">Card content</p>
</div>
```

### Input Fields

```tsx
<input className="
  w-full
  px-4 py-2
  border border-gray-300 rounded-lg
  focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
  placeholder:text-gray-400
  disabled:bg-gray-50 disabled:cursor-not-allowed
" />
```

### Badges

```tsx
// Status Badges
<span className="
  inline-flex items-center
  px-2.5 py-0.5
  rounded-full
  text-xs font-medium
  bg-green-100 text-green-800
">
  Resolved
</span>

// Variants
<Badge variant="success">Resolved</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Critical</Badge>
<Badge variant="info">New</Badge>
```

### Avatars

```tsx
// Small
<Avatar size="sm" />  /* 32px (h-8 w-8) */

// Medium
<Avatar size="md" />  /* 40px (h-10 w-10) */

// Large
<Avatar size="lg" />  /* 48px (h-12 w-12) */

// Extra Large
<Avatar size="xl" />  /* 64px (h-16 w-16) */
```

---

## Shadows & Elevation

```css
/* Shadows (for cards, modals, dropdowns) */
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
--shadow-2xl: 0 25px 50px -12px rgb(0 0 0 / 0.25);
```

### Elevation Levels

1. **Base (shadow-sm)**: Cards, chips
2. **Raised (shadow)**: Buttons, input focus
3. **Overlay (shadow-md)**: Dropdowns, tooltips
4. **Modal (shadow-lg)**: Modals, dialogs
5. **Popup (shadow-xl)**: Popovers, menus
6. **Maximum (shadow-2xl)**: Full-screen overlays

---

## Border Radius

```css
--radius-none: 0;
--radius-sm: 0.125rem;   /* 2px */
--radius: 0.25rem;       /* 4px */
--radius-md: 0.375rem;   /* 6px */
--radius-lg: 0.5rem;     /* 8px */
--radius-xl: 0.75rem;    /* 12px */
--radius-2xl: 1rem;      /* 16px */
--radius-full: 9999px;   /* Pill shape */
```

**Usage:**
- **lg (8px)**: Buttons, cards, inputs (default)
- **xl (12px)**: Modals, large cards
- **full**: Avatars, badges, pills

---

## Animations & Transitions

### Durations

```css
--duration-75: 75ms;
--duration-100: 100ms;
--duration-150: 150ms;
--duration-200: 200ms;  /* Default */
--duration-300: 300ms;
--duration-500: 500ms;
--duration-700: 700ms;
--duration-1000: 1000ms;
```

### Easing Functions

```css
--ease-linear: linear;
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

### Common Transitions

```tsx
// Color transitions
className="transition-colors duration-200"

// All properties
className="transition-all duration-200"

// Shadow transitions
className="transition-shadow duration-200"

// Transform transitions
className="transition-transform duration-200"
```

### Animations

```css
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide In from Bottom */
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Spin (for loading) */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Pulse (for notifications) */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

---

## Icons

### Icon Library

**Primary**: [Lucide Icons](https://lucide.dev/)
- Consistent design language
- 1000+ icons
- Tree-shakeable
- TypeScript support

### Icon Sizes

```tsx
// Extra Small
<Icon size={12} />

// Small
<Icon size={16} />

// Medium (default)
<Icon size={20} />

// Large
<Icon size={24} />

// Extra Large
<Icon size={32} />
```

### Icon Usage

```tsx
import { Home, Bell, Settings, Users } from 'lucide-react';

// In buttons
<Button>
  <Home size={16} className="mr-2" />
  Dashboard
</Button>

// Standalone
<Bell size={20} className="text-gray-600" />

// With color
<CheckCircle size={24} className="text-green-500" />
```

---

## Dark Mode

### Color Adjustments

```css
/* Dark mode palette */
.dark {
  --bg-primary: #111827;     /* gray-900 */
  --bg-secondary: #1f2937;   /* gray-800 */
  --bg-tertiary: #374151;    /* gray-700 */
  
  --text-primary: #f9fafb;   /* gray-50 */
  --text-secondary: #d1d5db; /* gray-300 */
  --text-tertiary: #9ca3af;  /* gray-400 */
  
  --border-primary: #374151; /* gray-700 */
  --border-secondary: #4b5563; /* gray-600 */
}
```

### Implementation

```tsx
// Using Tailwind's dark mode
<div className="bg-white dark:bg-gray-900">
  <h1 className="text-gray-900 dark:text-gray-50">Title</h1>
  <p className="text-gray-600 dark:text-gray-300">Description</p>
</div>
```

### Dark Mode Toggle

```tsx
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
```

---

## Accessibility

### Focus States

All interactive elements MUST have visible focus states:

```tsx
className="focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
```

### Color Contrast

- **Normal text**: 4.5:1 minimum
- **Large text (18px+)**: 3:1 minimum
- **UI components**: 3:1 minimum

### ARIA Labels

```tsx
// Icon-only buttons
<button aria-label="Close modal">
  <X size={20} />
</button>

// Status indicators
<span className="status-badge" role="status" aria-label="Resolved">
  <CheckCircle />
</span>
```

### Keyboard Navigation

- **Tab**: Navigate forward
- **Shift+Tab**: Navigate backward
- **Enter/Space**: Activate buttons
- **Escape**: Close modals/dropdowns

---

## Responsive Design

### Mobile First

Design for mobile, enhance for desktop:

```tsx
// Mobile: Full width, desktop: Constrained
<div className="w-full md:max-w-md">

// Mobile: Stack, desktop: Horizontal
<div className="flex flex-col md:flex-row">

// Mobile: Hide, desktop: Show
<div className="hidden md:block">

// Mobile: Smaller text, desktop: Larger
<h1 className="text-2xl md:text-4xl">
```

### Touch Targets

Minimum **44x44px** for touch targets on mobile:

```tsx
// Good: Large enough for touch
<button className="h-11 px-4">  /* 44px height */

// Bad: Too small
<button className="h-6 px-2">   /* 24px height */
```

---

## Design Tokens

### Exporting Design Tokens

For use in other tools (Figma, Sketch, etc.):

```json
{
  "colors": {
    "primary": {
      "500": "#3b82f6"
    }
  },
  "spacing": {
    "4": "16px"
  },
  "typography": {
    "fontFamily": {
      "sans": "Inter, sans-serif"
    }
  }
}
```

### Figma Integration

Import design tokens using [Figma Tokens](https://www.figma.com/community/plugin/843461159747178978/Figma-Tokens) plugin.

---

## Component Library

### shadcn/ui

Cascade uses [shadcn/ui](https://ui.shadcn.com/) as the base component library:

**Benefits:**
- Copy-paste components (you own the code)
- Built on Radix UI (accessibility)
- Tailwind CSS styling
- TypeScript support
- Customizable

**Components Available:**
- Button, Input, Textarea
- Card, Badge, Avatar
- Dialog, Dropdown, Popover
- Table, Tabs, Accordion
- And 40+ more...

---

## Usage Examples

### Dashboard Card

```tsx
<Card className="p-6">
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-lg font-semibold text-gray-900">
      Total Issues
    </h3>
    <Badge variant="info">+12%</Badge>
  </div>
  
  <p className="text-4xl font-bold text-gray-900">
    247
  </p>
  
  <p className="text-sm text-gray-600 mt-2">
    <span className="text-green-600 font-medium">↑ 12%</span>
    {' '}from last month
  </p>
</Card>
```

### Issue Card

```tsx
<Card className="p-4 hover:shadow-md transition-shadow">
  <div className="flex items-start justify-between">
    <div className="flex-1">
      <h4 className="font-medium text-gray-900 mb-1">
        Broken projector in Room 204
      </h4>
      <p className="text-sm text-gray-600 mb-2">
        The projector is not turning on...
      </p>
      <div className="flex items-center gap-2">
        <Badge variant="warning">Pending</Badge>
        <span className="text-xs text-gray-500">2 hours ago</span>
      </div>
    </div>
    <Avatar src="/user.jpg" alt="John Doe" size="sm" />
  </div>
</Card>
```

---

## Tools & Resources

### Design Tools

- **Figma**: Design mockups
- **Tailwind CSS**: Styling framework
- **shadcn/ui**: Component library
- **Lucide Icons**: Icon library

### Testing Tools

- **axe DevTools**: Accessibility testing
- **Lighthouse**: Performance & accessibility audit
- **WAVE**: Web accessibility evaluation

### References

- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Material Design Color Tool](https://material.io/resources/color/)

---

## Maintaining the Design System

### Adding New Components

1. Follow existing patterns
2. Use design tokens
3. Ensure accessibility
4. Document in this file
5. Add to Storybook (if available)

### Changing Colors/Tokens

1. Update `tailwind.config.ts`
2. Update this documentation
3. Test in light and dark mode
4. Check color contrast
5. Update Figma library

---

## Conclusion

This design system ensures **consistency**, **accessibility**, and **scalability** across Cascade. Follow these guidelines when building new features or modifying existing ones.

**Questions?** Open an issue or contact the design team.

---

**Last Updated:** October 2025  
**Version:** 1.0.0

