# ♿ Accessibility Guide

**Making Cascade accessible to everyone - WCAG 2.1 AA Compliance**

---

## Table of Contents

1. [Accessibility Statement](#accessibility-statement)
2. [WCAG 2.1 AA Compliance](#wcag-21-aa-compliance)
3. [Keyboard Navigation](#keyboard-navigation)
4. [Screen Reader Support](#screen-reader-support)
5. [Color Contrast](#color-contrast)
6. [Focus Management](#focus-management)
7. [ARIA Labels](#aria-labels)
8. [Accessible Forms](#accessible-forms)
9. [Accessible Components](#accessible-components)
10. [Testing](#testing)
11. [Known Issues](#known-issues)
12. [Reporting Issues](#reporting-issues)

---

## Accessibility Statement

Cascade is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards.

### Conformance Status

Cascade **partially conforms** to WCAG 2.1 Level AA. "Partially conforms" means that some parts of the content do not fully conform to the accessibility standard.

### Target Date for Full Compliance

**December 2025**

---

## WCAG 2.1 AA Compliance

### Perceivable

#### ✅ Text Alternatives (1.1)
- All images have alt text
- Decorative images use `alt=""`
- Icons have ARIA labels

#### ✅ Time-based Media (1.2)
- N/A (no video/audio content currently)

#### ✅ Adaptable (1.3)
- Semantic HTML5 structure
- Proper heading hierarchy (h1 → h6)
- Logical reading order
- Responsive design

#### ✅ Distinguishable (1.4)
- Color contrast ratios meet AA standards
- Text can be resized up to 200%
- No horizontal scrolling at 320px width
- Text spacing is adjustable

### Operable

#### ✅ Keyboard Accessible (2.1)
- All functionality available via keyboard
- No keyboard traps
- Visible focus indicators

#### ✅ Enough Time (2.2)
- No time limits on tasks
- Session timeout warnings (15 min before)

#### ✅ Seizures (2.3)
- No flashing content

#### ✅ Navigable (2.4)
- Skip to main content link
- Page titles describe purpose
- Focus order is logical
- Link purpose is clear
- Breadcrumbs for navigation

### Understandable

#### ✅ Readable (3.1)
- Language declared (`lang="en"`)
- Terms are explained in context

#### ✅ Predictable (3.2)
- Consistent navigation
- No automatic context changes
- Consistent identification

#### ✅ Input Assistance (3.3)
- Error identification
- Labels and instructions
- Error suggestions
- Error prevention (confirmation dialogs)

### Robust

#### ✅ Compatible (4.1)
- Valid HTML
- ARIA attributes used correctly
- Status messages announced

---

## Keyboard Navigation

### Global Shortcuts

| Key | Action |
|-----|--------|
| `Tab` | Move focus forward |
| `Shift + Tab` | Move focus backward |
| `Enter` / `Space` | Activate button/link |
| `Escape` | Close modal/dropdown |
| `Arrow Keys` | Navigate within menus/dropdowns |
| `/` | Focus search bar |
| `?` | Show keyboard shortcuts (future) |

### Navigation

```tsx
// Skip to main content
<a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
  Skip to main content
</a>

<main id="main">
  {/* Content */}
</main>
```

### Focus Management

#### Modals

```tsx
import { useEffect, useRef } from 'react';
import { Dialog } from '@/components/ui/dialog';

export function AccessibleModal({ isOpen, onClose }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  
  useEffect(() => {
    if (isOpen) {
      // Store previous focus
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Focus first element (close button)
      closeButtonRef.current?.focus();
    } else {
      // Restore focus when closed
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <button ref={closeButtonRef} onClick={onClose} aria-label="Close">
          <X />
        </button>
        {/* Content */}
      </DialogContent>
    </Dialog>
  );
}
```

#### Dropdowns

```tsx
import { useEffect, useRef } from 'react';

export function AccessibleDropdown({ items }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [focusedIndex, setFocusedIndex] = useState(0);
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => Math.min(prev + 1, items.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        items[focusedIndex].onClick();
        setIsOpen(false);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };
  
  return (
    <div onKeyDown={handleKeyDown}>
      {/* Dropdown content */}
    </div>
  );
}
```

---

## Screen Reader Support

### Tested With

- **NVDA** (Windows) ✅
- **JAWS** (Windows) ✅
- **VoiceOver** (macOS, iOS) ✅
- **TalkBack** (Android) ⚠️ (needs improvement)

### Live Regions

```tsx
// Announce status changes
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {statusMessage}
</div>

// For urgent messages
<div
  role="alert"
  aria-live="assertive"
  aria-atomic="true"
  className="sr-only"
>
  {errorMessage}
</div>
```

### Screen Reader Only Text

```css
/* Tailwind utility: sr-only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.sr-only.focus:not-sr-only {
  position: static;
  width: auto;
  height: auto;
  padding: 0;
  margin: 0;
  overflow: visible;
  clip: auto;
  white-space: normal;
}
```

### Usage

```tsx
// Icon-only button
<button>
  <Bell size={20} aria-hidden="true" />
  <span className="sr-only">Notifications</span>
</button>

// Loading spinner
<div role="status">
  <Spinner aria-hidden="true" />
  <span className="sr-only">Loading...</span>
</div>
```

---

## Color Contrast

### Contrast Ratios (WCAG AA)

| Size | Normal Text | Large Text (18px+) |
|------|-------------|-------------------|
| Minimum | 4.5:1 | 3:1 |

### Color Palette (Contrast Ratios)

```css
/* Text on White Background */
--gray-900: #111827;  /* 16.78:1 ✅ */
--gray-800: #1f2937;  /* 14.07:1 ✅ */
--gray-700: #374151;  /* 10.84:1 ✅ */
--gray-600: #4b5563;  /* 7.88:1 ✅ */
--gray-500: #6b7280;  /* 5.55:1 ✅ */
--gray-400: #9ca3af;  /* 3.54:1 ❌ (use for large text only) */

/* Primary on White */
--primary-700: #1d4ed8; /* 5.32:1 ✅ */
--primary-600: #2563eb; /* 4.54:1 ✅ */
--primary-500: #3b82f6; /* 3.67:1 ⚠️ (large text only) */

/* White on Primary */
--white-on-primary-600: 4.54:1 ✅
--white-on-primary-700: 5.32:1 ✅
```

### Testing Contrast

```bash
# Use online tools:
# - WebAIM Contrast Checker
# - Coolors Contrast Checker
# - Chrome DevTools (Coverage tab)
```

### Accessible Color Combinations

```tsx
// Good: High contrast
<p className="text-gray-900 bg-white">
  Readable text
</p>

// Good: Button with sufficient contrast
<button className="bg-primary-600 text-white">
  Submit
</button>

// Bad: Low contrast
<p className="text-gray-400 bg-white">  {/* 3.54:1 - too low */}
  Hard to read
</p>

// Fix: Use darker color
<p className="text-gray-600 bg-white">  {/* 7.88:1 ✅ */}
  Much better
</p>
```

---

## Focus Management

### Visible Focus Indicators

All interactive elements MUST have visible focus indicators:

```tsx
// Default focus style (applied globally)
className="focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"

// Custom focus for buttons
className="focus-visible:ring-2 focus-visible:ring-primary-500"

// Focus within (for parent containers)
className="focus-within:ring-2 focus-within:ring-primary-300"
```

### Focus Order

Ensure logical tab order:

```tsx
// Bad: Illogical order
<div className="flex flex-col-reverse">
  <button tabIndex={3}>Third</button>
  <button tabIndex={1}>First</button>
  <button tabIndex={2}>Second</button>
</div>

// Good: Natural DOM order
<div className="flex flex-col">
  <button>First</button>
  <button>Second</button>
  <button>Third</button>
</div>
```

### Focus Trap

For modals, keep focus inside:

```tsx
import { useFocusTrap } from '@/hooks/use-focus-trap';

export function Modal({ children }) {
  const modalRef = useFocusTrap();
  
  return (
    <div ref={modalRef} role="dialog" aria-modal="true">
      {children}
    </div>
  );
}
```

**Implementation:**

```tsx
// hooks/use-focus-trap.ts
export function useFocusTrap() {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    
    const focusableElements = element.querySelectorAll(
      'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };
    
    element.addEventListener('keydown', handleKeyDown);
    return () => element.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  return ref;
}
```

---

## ARIA Labels

### When to Use ARIA

**Rule: Use semantic HTML first, ARIA as a last resort.**

```tsx
// Good: Semantic HTML (no ARIA needed)
<button>Submit</button>
<nav><ul><li><a href="/">Home</a></li></ul></nav>

// Bad: Overuse of ARIA
<div role="button" tabindex="0" aria-label="Submit">Submit</div>

// Good: ARIA for icon-only buttons
<button aria-label="Close dialog">
  <X aria-hidden="true" />
</button>
```

### Common ARIA Attributes

#### `aria-label`

```tsx
// Icon-only buttons
<button aria-label="Delete issue">
  <Trash2 size={20} />
</button>

// Search input
<input type="search" aria-label="Search issues" />
```

#### `aria-labelledby`

```tsx
<div role="dialog" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Confirm Delete</h2>
  <p>Are you sure?</p>
</div>
```

#### `aria-describedby`

```tsx
<input
  type="email"
  id="email"
  aria-describedby="email-error"
  aria-invalid={hasError}
/>
{hasError && (
  <span id="email-error" role="alert">
    Please enter a valid email
  </span>
)}
```

#### `aria-live`

```tsx
// Polite announcements (non-urgent)
<div role="status" aria-live="polite">
  {successMessage}
</div>

// Assertive announcements (urgent)
<div role="alert" aria-live="assertive">
  {errorMessage}
</div>
```

#### `aria-expanded`

```tsx
<button
  aria-expanded={isOpen}
  aria-controls="dropdown-menu"
  onClick={() => setIsOpen(!isOpen)}
>
  Menu
</button>
<div id="dropdown-menu" hidden={!isOpen}>
  {/* Menu items */}
</div>
```

#### `aria-current`

```tsx
// Navigation
<NavLink href="/" aria-current={isActive ? 'page' : undefined}>
  Home
</NavLink>
```

---

## Accessible Forms

### Labels

```tsx
// Always use labels
<label htmlFor="username">Username</label>
<input id="username" type="text" />

// Or wrap input
<label>
  Username
  <input type="text" />
</label>
```

### Error Messages

```tsx
<div>
  <label htmlFor="email">Email</label>
  <input
    id="email"
    type="email"
    aria-describedby={hasError ? 'email-error' : undefined}
    aria-invalid={hasError}
  />
  {hasError && (
    <span id="email-error" role="alert" className="text-red-600">
      Please enter a valid email address
    </span>
  )}
</div>
```

### Required Fields

```tsx
<label htmlFor="title">
  Title
  <span aria-label="required" className="text-red-500"> *</span>
</label>
<input id="title" type="text" required />
```

### Form Validation

```tsx
<form onSubmit={handleSubmit} noValidate>
  <div role="alert" aria-live="polite">
    {formError && <p>{formError}</p>}
  </div>
  
  {/* Form fields */}
  
  <button type="submit">Submit</button>
</form>
```

---

## Accessible Components

### Buttons

```tsx
// Primary button
<button
  type="button"
  className="btn-primary"
  disabled={isLoading}
  aria-busy={isLoading}
>
  {isLoading ? 'Submitting...' : 'Submit'}
</button>

// Icon-only button
<button aria-label="Add new issue">
  <Plus size={20} aria-hidden="true" />
</button>

// Link styled as button
<a href="/create" className="btn-primary" role="button">
  Create Issue
</a>
```

### Links

```tsx
// Descriptive link text
<a href="/issue/123">View issue #123</a>

// Bad: "Click here"
<a href="/issue/123">Click here</a>  {/* ❌ */}

// External link
<a href="https://example.com" target="_blank" rel="noopener noreferrer">
  External Site
  <span className="sr-only">(opens in new tab)</span>
</a>
```

### Modals/Dialogs

```tsx
<Dialog
  open={isOpen}
  onOpenChange={setIsOpen}
  role="dialog"
  aria-modal="true"
  aria-labelledby="dialog-title"
  aria-describedby="dialog-description"
>
  <DialogTitle id="dialog-title">Confirm Delete</DialogTitle>
  <DialogDescription id="dialog-description">
    Are you sure you want to delete this issue?
  </DialogDescription>
  <DialogFooter>
    <Button onClick={onCancel}>Cancel</Button>
    <Button onClick={onConfirm} variant="danger">Delete</Button>
  </DialogFooter>
</Dialog>
```

### Tooltips

```tsx
import { Tooltip } from '@/components/ui/tooltip';

<Tooltip>
  <TooltipTrigger asChild>
    <button aria-label="Help">
      <HelpCircle size={20} />
    </button>
  </TooltipTrigger>
  <TooltipContent role="tooltip">
    This button does XYZ
  </TooltipContent>
</Tooltip>
```

### Tabs

```tsx
<Tabs defaultValue="tab1">
  <TabsList role="tablist">
    <TabsTrigger value="tab1" role="tab" aria-selected={true}>
      Tab 1
    </TabsTrigger>
    <TabsTrigger value="tab2" role="tab" aria-selected={false}>
      Tab 2
    </TabsTrigger>
  </TabsList>
  
  <TabsContent value="tab1" role="tabpanel">
    Content 1
  </TabsContent>
  <TabsContent value="tab2" role="tabpanel">
    Content 2
  </TabsContent>
</Tabs>
```

### Alerts

```tsx
<Alert role="alert" variant="destructive">
  <AlertCircle className="h-4 w-4" aria-hidden="true" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Something went wrong. Please try again.
  </AlertDescription>
</Alert>
```

---

## Testing

### Automated Testing

#### axe-core

```bash
npm install --save-dev @axe-core/react
```

```tsx
// _app.tsx or app/layout.tsx (dev only)
if (process.env.NODE_ENV === 'development') {
  import('@axe-core/react').then((axe) => {
    axe.default(React, ReactDOM, 1000);
  });
}
```

#### Jest + jest-axe

```bash
npm install --save-dev jest-axe
```

```tsx
// __tests__/accessibility.test.tsx
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { HomePage } from '@/components/pages/HomePage';

expect.extend(toHaveNoViolations);

test('HomePage has no accessibility violations', async () => {
  const { container } = render(<HomePage />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

#### Playwright Accessibility Tests

```typescript
// e2e/accessibility.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('should not have accessibility violations', async ({ page }) => {
  await page.goto('/');
  
  const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
  
  expect(accessibilityScanResults.violations).toEqual([]);
});
```

### Manual Testing

#### Keyboard Testing

1. Unplug your mouse
2. Navigate entire site with keyboard only
3. Check all interactive elements are reachable
4. Verify focus indicators are visible

#### Screen Reader Testing

**macOS (VoiceOver):**
```bash
Cmd + F5  # Toggle VoiceOver
```

**Windows (NVDA):**
1. Download NVDA (free)
2. Start NVDA
3. Navigate with Tab/Arrow keys

**Testing Checklist:**
- [ ] All images announced with alt text
- [ ] Form fields have labels
- [ ] Buttons announce their purpose
- [ ] Headings are in logical order
- [ ] Status changes are announced
- [ ] Modal focus is trapped

#### Color Contrast Testing

**Tools:**
- WebAIM Contrast Checker
- Chrome DevTools Lighthouse
- axe DevTools browser extension

**Manual Check:**
```bash
# Run Lighthouse
npx lighthouse http://localhost:3000 --view
```

---

## Known Issues

### In Progress

1. **Mobile: TalkBack support** - Improving Android screen reader experience (Target: Nov 2025)
2. **Dark mode: Some contrast issues** - Adjusting colors for AA compliance (Target: Nov 2025)
3. **Charts: Lack of text alternatives** - Adding data tables for screen readers (Target: Dec 2025)

### Wontfix (With Workarounds)

None currently

---

## Reporting Issues

### How to Report

If you encounter an accessibility issue:

1. **Open an issue**: [GitHub Issues](https://github.com/yourrepo/cascade/issues/new)
2. **Email**: accessibility@yourcompany.com
3. **Include**:
   - Page URL
   - Browser/Screen reader
   - Description of issue
   - Screenshots (if applicable)

### Response Time

- **Critical issues**: 48 hours
- **Major issues**: 7 days
- **Minor issues**: 14 days

---

## Resources

### Guidelines
- [WCAG 2.1 Quick Reference](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility Guide](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [A11y Project Checklist](https://www.a11yproject.com/checklist/)

### Tools
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE Browser Extension](https://wave.webaim.org/extension/)
- [NVDA Screen Reader](https://www.nvaccess.org/)

### Training
- [Web Accessibility by Google](https://www.udacity.com/course/web-accessibility--ud891)
- [Deque University](https://dequeuniversity.com/)

---

## Conclusion

Accessibility is an ongoing commitment. Every new feature must be evaluated for accessibility compliance. **When in doubt, test with real users.**

**Questions?** Contact the accessibility team or open an issue.

---

**Last Updated:** October 2025  
**Compliance Level:** WCAG 2.1 AA (Partial)  
**Target:** Full compliance by December 2025

