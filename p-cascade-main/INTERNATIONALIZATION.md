# 🌍 Internationalization (i18n)

**Complete guide for adding multi-language support to Cascade**

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Setup](#setup)
4. [Translation Files](#translation-files)
5. [Usage in Components](#usage-in-components)
6. [Language Switcher](#language-switcher)
7. [Date & Time Formatting](#date--time-formatting)
8. [Number Formatting](#number-formatting)
9. [Pluralization](#pluralization)
10. [RTL Support](#rtl-support)
11. [Best Practices](#best-practices)
12. [Translation Workflow](#translation-workflow)

---

## Overview

### Status

**Current:** Single language (English)  
**Planned:** Multi-language support in v2.1 (Q4 2026)

### Supported Languages (Planned)

| Language | Code | Status | Priority |
|----------|------|--------|----------|
| English | `en` | ✅ Implemented | High |
| Spanish | `es` | 📋 Planned | High |
| French | `fr` | 📋 Planned | High |
| German | `de` | 📋 Planned | Medium |
| Chinese (Simplified) | `zh-CN` | 📋 Planned | Medium |
| Hindi | `hi` | 📋 Planned | Medium |
| Arabic | `ar` | 📋 Planned | Low |
| Japanese | `ja` | 📋 Planned | Low |

---

## Technology Stack

### Recommended: next-intl

**Why next-intl?**
- Built specifically for Next.js 13+ App Router
- Type-safe translations
- Automatic locale detection
- Server and client components support
- Small bundle size
- Excellent DX

**Alternatives considered:**
- `react-i18next`: More mature but larger bundle
- `next-translate`: Good but less type-safe
- `react-intl` (FormatJS): Powerful but complex

---

## Setup

### Install next-intl

```bash
npm install next-intl
```

### Project Structure

```
app/
├── [locale]/
│   ├── layout.tsx
│   ├── page.tsx
│   └── ...
├── i18n.ts
└── middleware.ts

messages/
├── en.json
├── es.json
├── fr.json
└── ...
```

### Configuration

**File:** `i18n.ts`

```typescript
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`./messages/${locale}.json`)).default
}));
```

**File:** `middleware.ts`

```typescript
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  // A list of all locales that are supported
  locales: ['en', 'es', 'fr', 'de'],
  
  // The default locale
  defaultLocale: 'en',
  
  // Locale detection
  localeDetection: true,
  
  // Path prefix
  localePrefix: 'as-needed'  // Only add prefix for non-default locales
});

export const config = {
  // Match all pathnames except API routes and static files
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
```

**File:** `next.config.mjs`

```javascript
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {};

export default withNextIntl(nextConfig);
```

**File:** `app/[locale]/layout.tsx`

```typescript
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export default async function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

---

## Translation Files

### English (messages/en.json)

```json
{
  "common": {
    "submit": "Submit",
    "cancel": "Cancel",
    "save": "Save",
    "delete": "Delete",
    "edit": "Edit",
    "back": "Back",
    "loading": "Loading...",
    "error": "Error",
    "success": "Success"
  },
  "navigation": {
    "home": "Home",
    "issues": "My Issues",
    "create": "Create Issue",
    "dashboard": "Dashboard",
    "profile": "Profile"
  },
  "auth": {
    "login": "Login",
    "logout": "Logout",
    "username": "Username",
    "password": "Password",
    "loginButton": "Sign In",
    "loginError": "Invalid username or password"
  },
  "issues": {
    "title": "Issues",
    "createNew": "Create New Issue",
    "noIssues": "No issues found",
    "status": {
      "pending": "Pending",
      "investigating": "Investigating",
      "in-progress": "In Progress",
      "resolved": "Resolved",
      "closed": "Closed"
    },
    "priority": {
      "low": "Low",
      "medium": "Medium",
      "high": "High",
      "urgent": "Urgent"
    },
    "form": {
      "titleLabel": "Title",
      "titlePlaceholder": "Describe the issue briefly",
      "descriptionLabel": "Description",
      "descriptionPlaceholder": "Provide details about the issue",
      "roomLabel": "Room Number",
      "priorityLabel": "Priority",
      "departmentLabel": "Department"
    },
    "details": {
      "createdBy": "Created by",
      "createdAt": "Created at",
      "updatedAt": "Updated at",
      "assignedTo": "Assigned to",
      "room": "Room"
    },
    "messages": {
      "createSuccess": "Issue created successfully",
      "updateSuccess": "Issue updated successfully",
      "deleteSuccess": "Issue deleted successfully",
      "deleteConfirm": "Are you sure you want to delete this issue?"
    }
  },
  "dashboard": {
    "title": "Dashboard",
    "totalIssues": "Total Issues",
    "pendingIssues": "Pending",
    "resolvedIssues": "Resolved",
    "statistics": "Statistics",
    "recentActivity": "Recent Activity"
  },
  "errors": {
    "notFound": "Page not found",
    "serverError": "Internal server error",
    "unauthorized": "You are not authorized to access this page",
    "forbidden": "Access denied"
  }
}
```

### Spanish (messages/es.json)

```json
{
  "common": {
    "submit": "Enviar",
    "cancel": "Cancelar",
    "save": "Guardar",
    "delete": "Eliminar",
    "edit": "Editar",
    "back": "Volver",
    "loading": "Cargando...",
    "error": "Error",
    "success": "Éxito"
  },
  "navigation": {
    "home": "Inicio",
    "issues": "Mis Problemas",
    "create": "Crear Problema",
    "dashboard": "Panel",
    "profile": "Perfil"
  },
  "auth": {
    "login": "Iniciar sesión",
    "logout": "Cerrar sesión",
    "username": "Usuario",
    "password": "Contraseña",
    "loginButton": "Entrar",
    "loginError": "Usuario o contraseña inválidos"
  }
  // ... more translations
}
```

---

## Usage in Components

### Server Components

```typescript
// app/[locale]/page.tsx
import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('navigation');
  
  return (
    <div>
      <h1>{t('home')}</h1>
    </div>
  );
}
```

### Client Components

```typescript
'use client';

import { useTranslations } from 'next-intl';

export function CreateIssueButton() {
  const t = useTranslations('issues');
  
  return (
    <button>{t('createNew')}</button>
  );
}
```

### With Parameters

```typescript
// messages/en.json
{
  "issues": {
    "count": "{count, plural, =0 {No issues} =1 {1 issue} other {# issues}}"
  }
}

// Component
const t = useTranslations('issues');

<p>{t('count', { count: issues.length })}</p>
```

### Rich Text Formatting

```typescript
// messages/en.json
{
  "welcome": "Welcome <strong>{name}</strong>!"
}

// Component
const t = useTranslations();

<p>
  {t.rich('welcome', {
    name: user.name,
    strong: (chunks) => <strong className="font-bold">{chunks}</strong>
  })}
</p>
```

---

## Language Switcher

### Simple Dropdown

```typescript
'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Select } from '@/components/ui/select';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
];

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  
  const handleChange = (newLocale: string) => {
    // Remove current locale from pathname
    const pathWithoutLocale = pathname.replace(`/${locale}`, '');
    
    // Navigate to same page with new locale
    router.push(`/${newLocale}${pathWithoutLocale}`);
  };
  
  return (
    <Select
      value={locale}
      onChange={handleChange}
      options={LANGUAGES.map(lang => ({
        value: lang.code,
        label: `${lang.flag} ${lang.name}`,
      }))}
    />
  );
}
```

### Dropdown Menu

```typescript
import { Languages } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LanguageSwitcher() {
  const locale = useLocale();
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Languages size={20} />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleChange(lang.code)}
            className={locale === lang.code ? 'bg-gray-100' : ''}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

---

## Date & Time Formatting

### Using next-intl

```typescript
import { useFormatter } from 'next-intl';

export function IssueCard({ issue }) {
  const format = useFormatter();
  
  // Format date
  const createdDate = format.dateTime(issue.createdAt, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  // Relative time
  const relativeTime = format.relativeTime(issue.createdAt);
  
  return (
    <div>
      <p>Created: {createdDate}</p>
      <p>{relativeTime}</p> {/* "2 hours ago" */}
    </div>
  );
}
```

### Date Formatting Options

```typescript
// Full date: October 23, 2025
format.dateTime(date, {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});

// Short date: 10/23/25
format.dateTime(date, {
  year: '2-digit',
  month: 'numeric',
  day: 'numeric'
});

// Time: 3:45 PM
format.dateTime(date, {
  hour: 'numeric',
  minute: 'numeric',
  hour12: true
});

// Date + Time: Oct 23, 2025, 3:45 PM
format.dateTime(date, {
  dateStyle: 'medium',
  timeStyle: 'short'
});
```

---

## Number Formatting

```typescript
import { useFormatter } from 'next-intl';

export function StatisticsWidget({ stats }) {
  const format = useFormatter();
  
  return (
    <div>
      {/* Number: 1,234 */}
      <p>{format.number(stats.total)}</p>
      
      {/* Percent: 45.2% */}
      <p>{format.number(stats.percentage / 100, {
        style: 'percent',
        minimumFractionDigits: 1
      })}</p>
      
      {/* Currency: $1,234.56 */}
      <p>{format.number(stats.cost, {
        style: 'currency',
        currency: 'USD'
      })}</p>
    </div>
  );
}
```

---

## Pluralization

### ICU Message Format

```json
{
  "issues": {
    "count": "{count, plural, =0 {No issues} =1 {1 issue} other {# issues}}",
    "selected": "{count, plural, =1 {1 issue selected} other {# issues selected}}"
  }
}
```

```typescript
const t = useTranslations('issues');

// count = 0: "No issues"
// count = 1: "1 issue"
// count = 5: "5 issues"
<p>{t('count', { count: issues.length })}</p>
```

### Select (Enumeration)

```json
{
  "welcome": "{gender, select, male {Hello Mr. {name}} female {Hello Ms. {name}} other {Hello {name}}}"
}
```

---

## RTL Support

### Enable RTL

```typescript
// app/[locale]/layout.tsx
export default async function LocaleLayout({
  children,
  params: { locale }
}) {
  const direction = locale === 'ar' ? 'rtl' : 'ltr';
  
  return (
    <html lang={locale} dir={direction}>
      <body>{children}</body>
    </html>
  );
}
```

### CSS for RTL

```css
/* Tailwind automatically handles RTL with dir attribute */
.card {
  @apply mr-4;  /* margin-right in LTR, margin-left in RTL */
}

/* Manual RTL styles */
[dir="rtl"] .custom-element {
  margin-left: 1rem;
}

[dir="ltr"] .custom-element {
  margin-right: 1rem;
}
```

---

## Best Practices

### 1. Never Hardcode Strings

```typescript
// ❌ Bad
<button>Submit</button>

// ✅ Good
<button>{t('common.submit')}</button>
```

### 2. Use Namespaces

```typescript
// ❌ Bad: All translations in one file
const t = useTranslations();
<p>{t('createNewIssue')}</p>

// ✅ Good: Organized by namespace
const t = useTranslations('issues');
<p>{t('createNew')}</p>
```

### 3. Extract Long Text

```typescript
// ❌ Bad: Long text in component
<p>
  To create a new issue, please fill out the form below with all required information...
</p>

// ✅ Good: Extract to translation file
<p>{t('issues.help.createInstructions')}</p>
```

### 4. Avoid String Concatenation

```typescript
// ❌ Bad
<p>{t('issues.total')} {count}</p>

// ✅ Good
<p>{t('issues.totalCount', { count })}</p>
```

### 5. Context-Aware Translations

```typescript
// messages/en.json
{
  "status": {
    "resolved": {
      "label": "Resolved",
      "description": "This issue has been resolved",
      "action": "Mark as Resolved"
    }
  }
}

// Component
<button>{t('status.resolved.action')}</button>
```

---

## Translation Workflow

### 1. Development Phase

```bash
# Extract translation keys from code
npm run extract-translations

# This creates messages/_default.json with all keys
```

### 2. Translation Phase

1. Send `messages/_default.json` to translators
2. Translators create `messages/es.json`, `messages/fr.json`, etc.
3. Review translations

### 3. Import Translations

```bash
# Import translated files
cp ~/Downloads/es.json messages/es.json
cp ~/Downloads/fr.json messages/fr.json
```

### 4. Verify Translations

```bash
# Check for missing translations
npm run check-translations

# Output:
# ✅ en: 100% (245/245)
# ⚠️  es: 87% (213/245) - 32 missing
# ❌ fr: 45% (110/245) - 135 missing
```

---

## Translation Management Tools

### Recommended: Crowdin

**Why Crowdin?**
- Web-based translation interface
- Collaboration features
- Translation memory
- Quality checks
- GitHub integration

**Setup:**

```yaml
# crowdin.yml
project_id: "cascade"
api_token_env: CROWDIN_API_TOKEN
files:
  - source: /messages/en.json
    translation: /messages/%two_letters_code%.json
```

**Alternative Tools:**
- **Localize**: Simple, affordable
- **Phrase**: Enterprise-grade
- **POEditor**: Free for small projects

---

## Testing Translations

### Visual Testing

```bash
# Test in Spanish
NEXT_PUBLIC_LOCALE=es npm run dev

# Visit http://localhost:3000/es
```

### Automated Testing

```typescript
// __tests__/i18n.test.ts
import { getTranslations } from 'next-intl/server';

describe('Translations', () => {
  it('should have all required keys in Spanish', async () => {
    const tEn = await getTranslations({ locale: 'en' });
    const tEs = await getTranslations({ locale: 'es' });
    
    const keysEn = Object.keys(tEn);
    const keysEs = Object.keys(tEs);
    
    expect(keysEs).toEqual(keysEn);
  });
});
```

---

## Roadmap

### v2.1 (Q4 2026)

- [ ] Implement next-intl
- [ ] English (default)
- [ ] Spanish
- [ ] French

### v2.2 (Q1 2027)

- [ ] German
- [ ] Chinese (Simplified)
- [ ] Hindi

### v2.3 (Q2 2027)

- [ ] Arabic (RTL support)
- [ ] Japanese
- [ ] Translation management platform integration

---

## Resources

- [next-intl Documentation](https://next-intl-docs.vercel.app/)
- [ICU Message Format](https://unicode-org.github.io/icu/userguide/format_parse/messages/)
- [Crowdin](https://crowdin.com/)
- [Unicode CLDR](https://cldr.unicode.org/)

---

**Last Updated:** October 2025  
**Version:** 1.0.0  
**Status:** Planning Phase

