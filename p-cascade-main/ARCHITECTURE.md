# 🏗️ Cascade Refactored Architecture

## 📋 Overview

This document describes the 7-layer architecture that powers Cascade. Each layer has a specific responsibility and communicates with adjacent layers only.

---

## 🎯 The 7 Architectural Layers

```
┌─────────────────────────────────────────┐
│  Layer 7: UI Components (Widgets)       │  ← Pure presentation
├─────────────────────────────────────────┤
│  Layer 6: Page Containers               │  ← Thin glue layer
├─────────────────────────────────────────┤
│  Layer 5: Presenters                    │  ← UI logic coordinator
├─────────────────────────────────────────┤
│  Layer 4: Registry & Rules              │  ← Configuration & decisions
├─────────────────────────────────────────┤
│  Layer 3: Services                      │  ← Business logic
├─────────────────────────────────────────┤
│  Layer 2: State Management (Features)   │  ← Data storage
├─────────────────────────────────────────┤
│  Layer 1: Storage Adapter               │  ← Persistence layer
└─────────────────────────────────────────┘
```

---

## Layer 1: Storage Adapter (Persistence)

**Location:** `lib/storage/`

**Purpose:** Handles data persistence - switches between localStorage and API.

**Files:**
- `index.ts` - Storage factory
- `local-storage-adapter.ts` - LocalStorage implementation
- `api-storage-adapter.ts` - API backend implementation

**Responsibilities:**
- ✅ Read/Write data to storage
- ✅ Switch between local/API mode
- ✅ Handle storage errors

**Does NOT:**
- ❌ Contain business logic
- ❌ Know about UI
- ❌ Validate data

**Example:**
```
storage.get('posts') → returns raw posts array
storage.set('posts', data) → saves to localStorage or API
```

---

## Layer 2: State Management (Features)

**Location:** `features/`

**Purpose:** Manages application state - holds data and provides CRUD operations.

**Files:**
- `auth/store.ts` - Authentication state
- `posts/store.ts` - Posts/issues state
- `*/index.ts` - Public API exports

**Responsibilities:**
- ✅ Store data in memory (posts[], user)
- ✅ Provide CRUD actions (create, read, update, delete)
- ✅ Call storage adapter to persist
- ✅ Handle loading states

**Does NOT:**
- ❌ Calculate statistics (moved to services)
- ❌ Check permissions (moved to rules)
- ❌ Filter/sort data (moved to presenters)
- ❌ Format data for display (moved to presenters)

**Example:**
```
usePostsStore.fetchPosts() → gets data from storage
usePostsStore.createPost(data) → saves new post
```

---

## Layer 3: Services (Business Logic)

**Location:** `lib/services/`

**Purpose:** Pure business logic - calculations, processing, algorithms.

**Files:**
- `statistics.service.ts` - Statistics calculations
- `post.service.ts` - Post-related business logic
- `user.service.ts` - User-related business logic

**Responsibilities:**
- ✅ Calculate statistics
- ✅ Process data
- ✅ Business rules and algorithms
- ✅ Pure functions (input → output)

**Does NOT:**
- ❌ Access stores directly
- ❌ Render UI
- ❌ Make decisions about permissions
- ❌ Store state

**Example:**
```
calculateUserStatistics(posts, userId)
  → { total: 5, resolved: 3, avgResolveTime: 24 }
```

---

## Layer 4: Registry & Rules (Configuration & Decisions)

**Location:** `lib/registry/` and `lib/rules/`

**Purpose:** Configuration system and decision engine.

### Registry (Configuration)

**Files:**
- `navigation.registry.ts` - Defines all views and navigation
- `fields.registry.ts` - Defines form fields configuration

**Responsibilities:**
- ✅ Define available views
- ✅ Define form fields
- ✅ Provide configuration data
- ✅ Single source of truth for app structure

**Example:**
```
navigationRegistry.getView('account')
  → { id: 'account', component: AccountPage, label: 'Account', ... }
```

### Rules (Decisions)

**Files:**
- `permissions.rules.ts` - Permission checks
- `validation.rules.ts` - Data validation
- `display.rules.ts` - UI visibility rules

**Responsibilities:**
- ✅ Check permissions (can user do X?)
- ✅ Validate data (is this input valid?)
- ✅ Decide UI visibility (should show this button?)
- ✅ Return true/false or validation results

**Example:**
```
permissionsRules.canPerform(user, 'post:delete', post)
  → true/false
```

---

## Layer 5: Presenters (UI Logic Coordinator)

**Location:** `lib/presenters/`

**Purpose:** Coordinate data preparation for views - the "brain" of each page.

**Files:**
- `useHomePresenter.ts` - Home view logic
- `useAccountPresenter.ts` - Account view logic
- `useCreatePostPresenter.ts` - Create post view logic
- `useMyIssuesPresenter.ts` - My issues view logic
- `useResolvedPresenter.ts` - Resolved issues view logic

**Responsibilities:**
- ✅ Get raw data from stores
- ✅ Call services for calculations
- ✅ Check rules for permissions
- ✅ Format data for display
- ✅ Prepare props for widgets
- ✅ Handle UI-specific logic

**Does NOT:**
- ❌ Render components
- ❌ Contain business logic
- ❌ Store data

**Example:**
```
useAccountPresenter() → {
  displayUser: { name, initials, memberSince },
  stats: { total, resolved },
  canEdit: true,
  widgets: [...]
}
```

**Flow:**
```
1. Get data: useAuthStore(), usePostsStore()
2. Calculate: statisticsService.calculate()
3. Check: permissionsRules.canPerform()
4. Format: formatDate(), getInitials()
5. Return: complete view model
```

---

## Layer 6: Page Containers

**Location:** `components/pages/`

**Purpose:** Thin glue layer - connects presenters to UI.

**Files:**
- `HomePage.tsx`
- `AccountPage.tsx`
- `CreatePostPage.tsx`
- `MyIssuesPage.tsx`
- `ResolvedPage.tsx`

**Responsibilities:**
- ✅ Call presenter hook
- ✅ Pass data to widgets
- ✅ Handle page-level layout

**Does NOT:**
- ❌ Contain logic
- ❌ Access stores directly
- ❌ Make decisions

**Example:**
```tsx
function AccountPage() {
  const vm = useAccountPresenter()
  return <WidgetRenderer widgets={vm.widgets} />
}
```

---

## Layer 7: UI Components

**Location:** `components/`

**Purpose:** Pure presentation - dumb components that render props.

### Widgets (`components/widgets/`)
- `ProfileWidget.tsx` - Profile display
- `StatisticsWidget.tsx` - Stats display
- `PostListWidget.tsx` - Post list display
- `PostFormWidget.tsx` - Post form
- `SystemInfoWidget.tsx` - System info display

### Shared (`components/shared/`)
- `WidgetRenderer.tsx` - Renders widget arrays
- `PostCard.tsx` - Post card component
- `StatusBadge.tsx` - Status badge

### Layout (`components/layout/`)
- `Sidebar.tsx` - Navigation sidebar

### UI (`components/ui/`)
- Base UI components (button, card, input, etc.)

**Responsibilities:**
- ✅ Render props
- ✅ Handle user interactions (emit events)
- ✅ Display data

**Does NOT:**
- ❌ Fetch data
- ❌ Contain business logic
- ❌ Make decisions
- ❌ Access stores directly

**Example:**
```tsx
<ProfileWidget 
  user={{ name: "John", initials: "JD" }}
  canEdit={true}
/>
```

---

## 🔄 Complete Data Flow Example

### User Clicks "Account" in Sidebar

```
1. Navigation (app/page.tsx)
   ↓
   navigationRegistry.getView('account')
   Returns: { component: AccountPage }

2. AccountPage Renders
   ↓
   const vm = useAccountPresenter()

3. useAccountPresenter Executes
   ↓
   a. Get data:
      - user = useAuthStore()
      - posts = usePostsStore()
   
   b. Calculate:
      - stats = statisticsService.calculate(posts, userId)
   
   c. Check permissions:
      - canEdit = permissionsRules.canPerform(user, 'profile:edit')
   
   d. Format display:
      - initials = getInitials(user.name)
      - memberSince = formatDate(user.createdAt)
   
   e. Return view model:
      { user, stats, canEdit, widgets }

4. AccountPage Receives View Model
   ↓
   Renders widgets with prepared data

5. Widgets Display
   ↓
   <ProfileWidget user={vm.user} canEdit={vm.canEdit} />
   <StatisticsWidget stats={vm.stats} />
```

---

## ✅ Benefits of This Architecture

### 1. **Isolation**
- Change permissions → edit 1 rule file (all views auto-update)
- Change business logic → edit 1 service (no UI changes)
- Change UI → edit widget (no logic changes)

### 2. **Testability**
- Test services without UI
- Test rules in isolation
- Mock presenters for component tests

### 3. **Maintainability**
- Clear responsibility per layer
- Easy to find where logic lives
- Changes don't ripple across layers

### 4. **Scalability**
- Add new view → 3 files (page + presenter + registry entry)
- Add new business logic → 1 service file
- Add new permission → 1 rule

### 5. **Team-Friendly**
- Junior devs work on widgets
- Senior devs work on services/rules
- Clear boundaries prevent conflicts

---

## 🚀 Implementation Order

### Phase 1: Foundation
1. ✅ `lib/types.ts` - All TypeScript types
2. ✅ `lib/config.ts` - Configuration
3. ✅ `lib/utils.ts` - Utility functions
4. ✅ `lib/storage/` - Storage adapters

### Phase 2: Core Logic
5. ✅ `features/*/store.ts` - State management
6. ✅ `lib/services/` - Business logic
7. ✅ `lib/rules/` - Rules engine
8. ✅ `lib/registry/` - Configuration

### Phase 3: UI Logic
9. ✅ `lib/presenters/` - Presenter hooks
10. ✅ `lib/schemas/` - Validation schemas

### Phase 4: UI Components
11. ✅ `components/ui/` - Base UI components
12. ✅ `components/shared/` - Shared components
13. ✅ `components/widgets/` - Widgets
14. ✅ `components/pages/` - Page containers

### Phase 5: App Layer
15. ✅ `app/layout.tsx` - Root layout
16. ✅ `app/page.tsx` - Main page
17. ✅ `components/layout/Sidebar.tsx` - Navigation
18. ✅ `app/api/` - API routes (optional)

---

## 📖 Key Principles

### 1. **Single Responsibility**
Each layer does ONE thing well.

### 2. **Dependency Direction**
Layers depend on layers below, never above:
```
UI → Presenters → Rules/Services → State → Storage
```

### 3. **No Skip Layers**
Don't skip layers:
- ❌ Widget directly accessing store
- ✅ Widget → Presenter → Store

### 4. **Pure Functions Preferred**
Services and rules should be pure functions when possible.

### 5. **Type Safety Everywhere**
Every layer has proper TypeScript types.

---

## 🎓 Quick Reference

**"Where do I put...?"**

| What | Where | Layer |
|------|-------|-------|
| Calculate stats | `lib/services/` | 3 |
| Check permission | `lib/rules/permissions.rules.ts` | 4 |
| Store data | `features/*/store.ts` | 2 |
| Format for UI | `lib/presenters/` | 5 |
| Render UI | `components/widgets/` | 7 |
| Form validation | `lib/schemas/` or `lib/rules/validation.rules.ts` | 4 |
| Add new view | Registry + Page + Presenter | 4, 5, 6 |
| API endpoint | `app/api/` | N/A |

---

**For questions or clarifications, refer to specific layer sections above.**

