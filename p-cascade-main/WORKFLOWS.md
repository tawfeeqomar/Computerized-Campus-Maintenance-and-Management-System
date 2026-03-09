# 🔄 Common Development Workflows

**Step-by-step guides for common tasks in Cascade**

---

## Table of Contents

1. [Adding a New Field to Issues](#adding-a-new-field-to-issues)
2. [Adding a New View/Page](#adding-a-new-viewpage)
3. [Changing Permissions](#changing-permissions)
4. [Adding a New User Role](#adding-a-new-user-role)
5. [Adding Validation Rules](#adding-validation-rules)
6. [Creating a New Widget](#creating-a-new-widget)
7. [Adding an API Endpoint](#adding-an-api-endpoint)
8. [Modifying Display Rules](#modifying-display-rules)
9. [Adding Navigation Items](#adding-navigation-items)
10. [Database Schema Changes](#database-schema-changes)
11. [Adding Third-Party Integration](#adding-third-party-integration)
12. [Implementing a New Feature (Full Stack)](#implementing-a-new-feature-full-stack)

---

## Adding a New Field to Issues

**Scenario:** You want to add a "Priority" field to issues.

### Step 1: Update Types

**File:** `lib/types.ts`

```typescript
export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Issue {
  // ... existing fields
  priority: IssuePriority;  // Add this
}
```

### Step 2: Update Schema

**File:** `lib/schemas/post.schema.ts`

```typescript
import { z } from 'zod';

export const postSchema = z.object({
  // ... existing fields
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});
```

### Step 3: Update Database (if using API)

**File:** `prisma/schema.prisma`

```prisma
model Issue {
  // ... existing fields
  priority String @default("medium")
}
```

Run migration:
```bash
npx prisma migrate dev --name add_priority_field
```

### Step 4: Update Field Registry

**File:** `lib/registry/fields.registry.ts`

```typescript
export const issueFieldsRegistry = {
  // ... existing fields
  priority: {
    type: 'select',
    label: 'Priority',
    placeholder: 'Select priority',
    options: [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
      { value: 'urgent', label: 'Urgent' },
    ],
    validation: z.enum(['low', 'medium', 'high', 'urgent']),
  },
};
```

### Step 5: Update Form Widget

**File:** `components/widgets/PostFormWidget.tsx`

```tsx
<Select
  label={fieldRegistry.priority.label}
  options={fieldRegistry.priority.options}
  value={formData.priority}
  onChange={(value) => setFormData({ ...formData, priority: value })}
/>
```

### Step 6: Update Display

**File:** `components/shared/PostCard.tsx`

```tsx
import { AlertCircle } from 'lucide-react';

<Badge 
  variant={getPriorityVariant(post.priority)}
  icon={<AlertCircle size={12} />}
>
  {post.priority}
</Badge>
```

### Step 7: Update API Endpoint

**File:** `app/api/issues/route.ts`

```typescript
export async function POST(req: Request) {
  const body = await req.json();
  const { priority, ...rest } = postSchema.parse(body);
  
  const issue = await db.issue.create({
    data: { priority, ...rest },
  });
  
  return NextResponse.json(issue);
}
```

### Step 8: Test

1. Create a new issue with priority
2. Edit existing issue priority
3. Filter issues by priority
4. Verify database persistence

**Done!** ✅ Priority field is now fully integrated.

---

## Adding a New View/Page

**Scenario:** You want to add an "Analytics" page.

### Step 1: Create Presenter Hook

**File:** `lib/presenters/useAnalyticsPresenter.ts`

```typescript
import { useAuth } from '@/features/auth';
import { usePosts } from '@/features/posts';
import { statisticsService } from '@/lib/services/statistics.service';

export function useAnalyticsPresenter() {
  const { user } = useAuth();
  const { posts } = usePosts();
  
  const analytics = statisticsService.calculateAnalytics(posts);
  
  return {
    user,
    analytics,
    isLoading: false,
  };
}
```

### Step 2: Create Page Container

**File:** `components/pages/AnalyticsPage.tsx`

```tsx
import { useAnalyticsPresenter } from '@/lib/presenters/useAnalyticsPresenter';
import { AnalyticsWidget } from '@/components/widgets/AnalyticsWidget';

export function AnalyticsPage() {
  const { analytics, isLoading } = useAnalyticsPresenter();
  
  if (isLoading) return <Spinner />;
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Analytics</h1>
      <AnalyticsWidget data={analytics} />
    </div>
  );
}
```

### Step 3: Create Widget (UI)

**File:** `components/widgets/AnalyticsWidget.tsx`

```tsx
export function AnalyticsWidget({ data }) {
  return (
    <div className="grid grid-cols-3 gap-6">
      <Card>
        <h3>Total Issues</h3>
        <p className="text-4xl">{data.total}</p>
      </Card>
      {/* More charts... */}
    </div>
  );
}
```

### Step 4: Create Next.js Route

**File:** `app/analytics/page.tsx`

```tsx
import { AnalyticsPage } from '@/components/pages/AnalyticsPage';

export default function Page() {
  return <AnalyticsPage />;
}
```

### Step 5: Add to Navigation Registry

**File:** `lib/registry/navigation.registry.ts`

```typescript
import { BarChart } from 'lucide-react';

export const navigationRegistry = {
  // ... existing items
  analytics: {
    path: '/analytics',
    label: 'Analytics',
    icon: BarChart,
    roles: ['hod', 'department'],
    order: 4,
  },
};
```

### Step 6: Add Permission Rules

**File:** `lib/rules/permissions.rules.ts`

```typescript
export const canAccessAnalytics = (user: User): boolean => {
  return ['hod', 'department'].includes(user.role);
};
```

### Step 7: Update Sidebar

**File:** `components/layout/Sidebar.tsx`

Sidebar automatically reads from `navigationRegistry`, so no changes needed if using `WidgetRenderer`.

### Step 8: Test

1. Navigate to `/analytics`
2. Check permissions for different roles
3. Verify data displays correctly

**Done!** ✅ Analytics page is live.

---

## Changing Permissions

**Scenario:** Students should now be able to delete their own issues.

### Step 1: Update Permission Rules

**File:** `lib/rules/permissions.rules.ts`

```typescript
export const canDeleteIssue = (user: User, issue: Issue): boolean => {
  // HOD can delete any issue
  if (user.role === 'hod') return true;
  
  // Department staff can delete issues in their department
  if (user.role === 'department' && issue.department === user.department) {
    return true;
  }
  
  // Students can delete their own issues (NEW)
  if (user.role === 'student' && issue.createdBy === user.id) {
    return true;
  }
  
  return false;
};
```

### Step 2: Update Display Rules

**File:** `lib/rules/display.rules.ts`

```typescript
export const showDeleteButton = (user: User, issue: Issue): boolean => {
  return canDeleteIssue(user, issue);
};
```

### Step 3: Update Widget

**File:** `components/widgets/PostListWidget.tsx`

```tsx
import { showDeleteButton } from '@/lib/rules/display.rules';

{showDeleteButton(user, issue) && (
  <Button 
    variant="danger" 
    onClick={() => handleDelete(issue.id)}
  >
    Delete
  </Button>
)}
```

### Step 4: Update API Endpoint

**File:** `app/api/issues/[id]/route.ts`

```typescript
export async function DELETE(req: Request, { params }) {
  const { user } = await auth(req);
  const issue = await getIssue(params.id);
  
  // Check permission
  if (!canDeleteIssue(user, issue)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 403 }
    );
  }
  
  await db.issue.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
```

### Step 5: Test

1. Log in as student
2. Try deleting own issue ✅
3. Try deleting another student's issue ❌
4. Check console for permission errors

**Done!** ✅ Students can now delete their own issues.

---

## Adding a New User Role

**Scenario:** Add a "Maintenance Staff" role.

### Step 1: Update Types

**File:** `lib/types.ts`

```typescript
export type UserRole = 'student' | 'hod' | 'department' | 'maintenance';  // Add this

export interface User {
  // ... existing fields
  role: UserRole;
}
```

### Step 2: Update Database Schema

**File:** `prisma/schema.prisma`

```prisma
enum UserRole {
  STUDENT
  HOD
  DEPARTMENT
  MAINTENANCE  // Add this
}
```

Run migration:
```bash
npx prisma migrate dev --name add_maintenance_role
```

### Step 3: Update Permission Rules

**File:** `lib/rules/permissions.rules.ts`

```typescript
export const canUpdateIssueStatus = (user: User, issue: Issue): boolean => {
  if (user.role === 'hod') return true;
  if (user.role === 'department' && issue.department === user.department) return true;
  
  // Maintenance can update status (NEW)
  if (user.role === 'maintenance') return true;
  
  return false;
};

export const canViewAllIssues = (user: User): boolean => {
  return ['hod', 'department', 'maintenance'].includes(user.role);
};
```

### Step 4: Update Navigation Registry

**File:** `lib/registry/navigation.registry.ts`

```typescript
export const navigationRegistry = {
  home: {
    path: '/',
    label: 'Home',
    icon: Home,
    roles: ['student', 'hod', 'department', 'maintenance'],  // Add here
  },
  // ... update all relevant nav items
};
```

### Step 5: Create Demo Credentials

**File:** `features/auth/demo-credentials.ts`

```typescript
export const DEMO_CREDENTIALS = [
  // ... existing credentials
  {
    username: 'maintenance',
    password: 'demo123',
    role: 'maintenance',
    name: 'Mike Wilson',
  },
];
```

### Step 6: Update Role-Based UI

**File:** `components/pages/HomePage.tsx`

```tsx
const getGreeting = (role: UserRole) => {
  switch (role) {
    case 'maintenance':
      return 'Welcome to your maintenance dashboard';
    // ... other roles
  }
};
```

### Step 7: Test

1. Login as maintenance user
2. Check accessible pages
3. Try updating issue status ✅
4. Try creating issues (should depend on rules)

**Done!** ✅ Maintenance role is fully integrated.

---

## Adding Validation Rules

**Scenario:** Issue titles must be at least 10 characters.

### Step 1: Update Validation Rules

**File:** `lib/rules/validation.rules.ts`

```typescript
import { z } from 'zod';

export const validateIssueTitle = (title: string): ValidationResult => {
  if (title.length < 10) {
    return {
      isValid: false,
      error: 'Title must be at least 10 characters',
    };
  }
  
  if (title.length > 200) {
    return {
      isValid: false,
      error: 'Title must be less than 200 characters',
    };
  }
  
  return { isValid: true };
};

export const issueValidationSchema = z.object({
  title: z.string()
    .min(10, 'Title must be at least 10 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  room: z.string().regex(/^\d{3}$/, 'Room must be 3 digits'),
});
```

### Step 2: Update Form Widget

**File:** `components/widgets/PostFormWidget.tsx`

```tsx
import { validateIssueTitle } from '@/lib/rules/validation.rules';

const [errors, setErrors] = useState({});

const handleTitleChange = (value: string) => {
  const result = validateIssueTitle(value);
  setErrors(prev => ({
    ...prev,
    title: result.error,
  }));
  setFormData({ ...formData, title: value });
};

<Input
  label="Title"
  value={formData.title}
  onChange={handleTitleChange}
  error={errors.title}
/>
```

### Step 3: Update API Validation

**File:** `app/api/issues/route.ts`

```typescript
import { issueValidationSchema } from '@/lib/rules/validation.rules';

export async function POST(req: Request) {
  const body = await req.json();
  
  // Validate
  const validation = issueValidationSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { errors: validation.error.flatten() },
      { status: 400 }
    );
  }
  
  // Create issue...
}
```

### Step 4: Add Real-Time Validation

**File:** `components/widgets/PostFormWidget.tsx`

```tsx
const [isValidating, setIsValidating] = useState(false);

const validateFormDebounced = useDebounce((formData) => {
  const result = issueValidationSchema.safeParse(formData);
  setErrors(result.success ? {} : result.error.flatten().fieldErrors);
}, 300);

useEffect(() => {
  validateFormDebounced(formData);
}, [formData]);
```

### Step 5: Test

1. Try submitting form with short title (< 10 chars) ❌
2. Check error message displays
3. Try valid title (>= 10 chars) ✅
4. Test API validation directly

**Done!** ✅ Validation rules are enforced.

---

## Creating a New Widget

**Scenario:** Create a "Quick Stats" widget for the dashboard.

### Step 1: Create Widget Component

**File:** `components/widgets/QuickStatsWidget.tsx`

```tsx
import { TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface QuickStatsWidgetProps {
  total: number;
  pending: number;
  resolved: number;
}

export function QuickStatsWidget({ total, pending, resolved }: QuickStatsWidgetProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Issues</p>
            <p className="text-3xl font-bold mt-1">{total}</p>
          </div>
          <TrendingUp className="text-blue-500" size={32} />
        </div>
      </Card>
      
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Pending</p>
            <p className="text-3xl font-bold mt-1">{pending}</p>
          </div>
          <AlertCircle className="text-yellow-500" size={32} />
        </div>
      </Card>
      
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Resolved</p>
            <p className="text-3xl font-bold mt-1">{resolved}</p>
          </div>
          <CheckCircle className="text-green-500" size={32} />
        </div>
      </Card>
    </div>
  );
}
```

### Step 2: Update Presenter

**File:** `lib/presenters/useHomePresenter.ts`

```typescript
import { statisticsService } from '@/lib/services/statistics.service';

export function useHomePresenter() {
  const { posts } = usePosts();
  
  const stats = {
    total: posts.length,
    pending: posts.filter(p => p.status === 'pending').length,
    resolved: posts.filter(p => p.status === 'resolved').length,
  };
  
  return { stats };
}
```

### Step 3: Add to Page

**File:** `components/pages/HomePage.tsx`

```tsx
import { QuickStatsWidget } from '@/components/widgets/QuickStatsWidget';

export function HomePage() {
  const { stats } = useHomePresenter();
  
  return (
    <div className="space-y-6">
      <QuickStatsWidget {...stats} />
      {/* Other widgets */}
    </div>
  );
}
```

### Step 4: Add to Storybook (optional)

**File:** `stories/QuickStatsWidget.stories.tsx`

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { QuickStatsWidget } from '@/components/widgets/QuickStatsWidget';

const meta: Meta<typeof QuickStatsWidget> = {
  title: 'Widgets/QuickStatsWidget',
  component: QuickStatsWidget,
};

export default meta;
type Story = StoryObj<typeof QuickStatsWidget>;

export const Default: Story = {
  args: {
    total: 247,
    pending: 42,
    resolved: 198,
  },
};
```

### Step 5: Test

1. View on homepage
2. Check responsiveness
3. Test with different data values
4. Verify loading states

**Done!** ✅ QuickStatsWidget is ready.

---

## Adding an API Endpoint

**Scenario:** Create an endpoint to get issues by department.

### Step 1: Create API Route

**File:** `app/api/issues/by-department/[dept]/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: { dept: string } }
) {
  try {
    // Authenticate
    const { user } = await auth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Check permission
    if (user.role !== 'hod' && user.department !== params.dept) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }
    
    // Fetch issues
    const issues = await db.issue.findMany({
      where: { department: params.dept },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json({ issues });
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Step 2: Add Type Definitions

**File:** `lib/types.ts`

```typescript
export interface IssuesByDepartmentResponse {
  issues: Issue[];
}
```

### Step 3: Create Service Function

**File:** `lib/services/post.service.ts`

```typescript
export const postService = {
  async getByDepartment(department: string): Promise<Issue[]> {
    const response = await fetch(`/api/issues/by-department/${department}`);
    if (!response.ok) throw new Error('Failed to fetch issues');
    const data = await response.json();
    return data.issues;
  },
};
```

### Step 4: Update Store (if needed)

**File:** `features/posts/store.ts`

```typescript
export const usePostsStore = create<PostsState>((set) => ({
  // ... existing state
  
  loadByDepartment: async (dept: string) => {
    set({ isLoading: true });
    try {
      const issues = await postService.getByDepartment(dept);
      set({ posts: issues, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },
}));
```

### Step 5: Document API

**File:** `API-DOCS.md`

```markdown
### Get Issues by Department

**Endpoint:** `GET /api/issues/by-department/:dept`

**Auth:** Required

**Permissions:** HOD or department staff

**Response:**
```json
{
  "issues": [...]
}
```
```

### Step 6: Test

```bash
# Test with curl
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/issues/by-department/CS
```

**Done!** ✅ API endpoint is live.

---

## Modifying Display Rules

**Scenario:** Hide issue description if status is "closed".

### Step 1: Update Display Rules

**File:** `lib/rules/display.rules.ts`

```typescript
export const showDescription = (issue: Issue): boolean => {
  // Hide description for closed issues
  return issue.status !== 'closed';
};

export const showStatusBadge = (issue: Issue): boolean => {
  return true; // Always show
};

export const getDescriptionPreview = (issue: Issue): string => {
  if (!showDescription(issue)) {
    return '[This issue has been closed]';
  }
  
  return issue.description.slice(0, 100) + '...';
};
```

### Step 2: Update Widget

**File:** `components/shared/PostCard.tsx`

```tsx
import { showDescription, getDescriptionPreview } from '@/lib/rules/display.rules';

export function PostCard({ issue }: { issue: Issue }) {
  return (
    <Card>
      <h3>{issue.title}</h3>
      
      {showDescription(issue) ? (
        <p>{issue.description}</p>
      ) : (
        <p className="text-gray-400 italic">
          [This issue has been closed]
        </p>
      )}
      
      {/* Or use preview */}
      <p>{getDescriptionPreview(issue)}</p>
    </Card>
  );
}
```

### Step 3: Test

1. View open issue ✅ (description shows)
2. Close an issue
3. View closed issue ❌ (description hidden)

**Done!** ✅ Display rules updated.

---

## Adding Navigation Items

**Scenario:** Add a "Reports" page to navigation.

### Step 1: Update Navigation Registry

**File:** `lib/registry/navigation.registry.ts`

```typescript
import { FileText } from 'lucide-react';

export const navigationRegistry = {
  // ... existing items
  reports: {
    path: '/reports',
    label: 'Reports',
    icon: FileText,
    roles: ['hod', 'department'],
    order: 5,
    badge: () => 'New',  // Optional badge
  },
};
```

### Step 2: Create Page

**File:** `app/reports/page.tsx`

```tsx
import { ReportsPage } from '@/components/pages/ReportsPage';

export default function Page() {
  return <ReportsPage />;
}
```

### Step 3: Update Sidebar (if manual)

If using `WidgetRenderer`, sidebar auto-updates from registry. If manual:

**File:** `components/layout/Sidebar.tsx`

```tsx
import { navigationRegistry } from '@/lib/registry/navigation.registry';

const navItems = Object.values(navigationRegistry).sort((a, b) => a.order - b.order);

{navItems.map(item => (
  <NavLink key={item.path} {...item} />
))}
```

### Step 4: Add Permission Check

**File:** `lib/rules/permissions.rules.ts`

```typescript
export const canAccessReports = (user: User): boolean => {
  return ['hod', 'department'].includes(user.role);
};
```

### Step 5: Test

1. Check sidebar shows "Reports"
2. Click navigates to `/reports`
3. Student users don't see it
4. Badge displays (if set)

**Done!** ✅ Navigation updated.

---

## Database Schema Changes

**Scenario:** Add "attachments" support to issues.

### Step 1: Update Prisma Schema

**File:** `prisma/schema.prisma`

```prisma
model Issue {
  // ... existing fields
  attachments Attachment[]
}

model Attachment {
  id        String   @id @default(cuid())
  issueId   String
  issue     Issue    @relation(fields: [issueId], references: [id], onDelete: Cascade)
  filename  String
  url       String
  size      Int
  mimeType  String
  createdAt DateTime @default(now())
}
```

### Step 2: Run Migration

```bash
npx prisma migrate dev --name add_attachments
```

### Step 3: Update Types

**File:** `lib/types.ts`

```typescript
export interface Attachment {
  id: string;
  issueId: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: Date;
}

export interface Issue {
  // ... existing fields
  attachments?: Attachment[];
}
```

### Step 4: Create Upload Service

**File:** `lib/services/upload.service.ts`

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export const uploadService = {
  async uploadFile(file: File): Promise<string> {
    const s3 = new S3Client({ region: process.env.AWS_REGION });
    
    const key = `attachments/${Date.now()}-${file.name}`;
    
    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
    }));
    
    return `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`;
  },
};
```

### Step 5: Update API

**File:** `app/api/issues/[id]/attachments/route.ts`

```typescript
export async function POST(req: Request, { params }) {
  const formData = await req.formData();
  const file = formData.get('file') as File;
  
  // Upload to S3
  const url = await uploadService.uploadFile(file);
  
  // Save to database
  const attachment = await db.attachment.create({
    data: {
      issueId: params.id,
      filename: file.name,
      url,
      size: file.size,
      mimeType: file.type,
    },
  });
  
  return NextResponse.json({ attachment });
}
```

### Step 6: Update Form Widget

**File:** `components/widgets/PostFormWidget.tsx`

```tsx
const [attachments, setAttachments] = useState<File[]>([]);

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(e.target.files || []);
  setAttachments(prev => [...prev, ...files]);
};

<input 
  type="file" 
  multiple 
  onChange={handleFileChange}
  accept="image/*,.pdf"
/>

{attachments.map(file => (
  <div key={file.name}>
    {file.name} ({(file.size / 1024).toFixed(2)} KB)
  </div>
))}
```

### Step 7: Test

1. Upload file ✅
2. Check S3 bucket
3. Verify database record
4. Display attachments in UI

**Done!** ✅ Attachments feature added.

---

## Adding Third-Party Integration

**Scenario:** Integrate Slack notifications.

### Step 1: Install Package

```bash
npm install @slack/web-api
```

### Step 2: Add Environment Variables

**File:** `.env.local`

```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/XXX/YYY/ZZZ
SLACK_CHANNEL=#cascade-issues
```

### Step 3: Create Service

**File:** `lib/services/slack.service.ts`

```typescript
import { WebClient } from '@slack/web-api';

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export const slackService = {
  async sendNotification(issue: Issue) {
    if (!process.env.SLACK_WEBHOOK_URL) return;
    
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `New issue created: ${issue.title}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*${issue.title}*\n${issue.description}`,
            },
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Status: ${issue.status} | Room: ${issue.room}`,
              },
            ],
          },
        ],
      }),
    });
  },
};
```

### Step 4: Integrate with API

**File:** `app/api/issues/route.ts`

```typescript
import { slackService } from '@/lib/services/slack.service';

export async function POST(req: Request) {
  // ... create issue
  const issue = await db.issue.create({ data });
  
  // Send Slack notification
  await slackService.sendNotification(issue);
  
  return NextResponse.json({ issue });
}
```

### Step 5: Add Feature Flag

**File:** `.env.local`

```
ENABLE_SLACK_NOTIFICATIONS=true
```

**File:** `lib/config.ts`

```typescript
export const config = {
  features: {
    slackNotifications: process.env.ENABLE_SLACK_NOTIFICATIONS === 'true',
  },
};
```

### Step 6: Conditional Execution

```typescript
if (config.features.slackNotifications) {
  await slackService.sendNotification(issue);
}
```

### Step 7: Test

1. Create issue
2. Check Slack channel for message ✅
3. Disable feature flag
4. Verify no notification sent

**Done!** ✅ Slack integration complete.

---

## Implementing a New Feature (Full Stack)

**Scenario:** Add "Comments" feature to issues.

### Step 1: Define Types

**File:** `lib/types.ts`

```typescript
export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}
```

### Step 2: Update Database

**File:** `prisma/schema.prisma`

```prisma
model Comment {
  id        String   @id @default(cuid())
  issueId   String
  issue     Issue    @relation(fields: [issueId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  content   String   @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Issue {
  // ... existing fields
  comments  Comment[]
}
```

Run migration:
```bash
npx prisma migrate dev --name add_comments
```

### Step 3: Create API Endpoints

**File:** `app/api/issues/[id]/comments/route.ts`

```typescript
// GET - Fetch comments
export async function GET(req: Request, { params }) {
  const comments = await db.comment.findMany({
    where: { issueId: params.id },
    include: { user: true },
    orderBy: { createdAt: 'desc' },
  });
  
  return NextResponse.json({ comments });
}

// POST - Create comment
export async function POST(req: Request, { params }) {
  const { user } = await auth(req);
  const { content } = await req.json();
  
  const comment = await db.comment.create({
    data: {
      issueId: params.id,
      userId: user.id,
      content,
    },
    include: { user: true },
  });
  
  return NextResponse.json({ comment });
}
```

### Step 4: Create Service

**File:** `lib/services/comment.service.ts`

```typescript
export const commentService = {
  async getComments(issueId: string): Promise<Comment[]> {
    const res = await fetch(`/api/issues/${issueId}/comments`);
    const data = await res.json();
    return data.comments;
  },
  
  async addComment(issueId: string, content: string): Promise<Comment> {
    const res = await fetch(`/api/issues/${issueId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    const data = await res.json();
    return data.comment;
  },
};
```

### Step 5: Create Store

**File:** `features/comments/store.ts`

```typescript
import { create } from 'zustand';

interface CommentsState {
  comments: Comment[];
  isLoading: boolean;
  loadComments: (issueId: string) => Promise<void>;
  addComment: (issueId: string, content: string) => Promise<void>;
}

export const useCommentsStore = create<CommentsState>((set, get) => ({
  comments: [],
  isLoading: false,
  
  loadComments: async (issueId) => {
    set({ isLoading: true });
    const comments = await commentService.getComments(issueId);
    set({ comments, isLoading: false });
  },
  
  addComment: async (issueId, content) => {
    const comment = await commentService.addComment(issueId, content);
    set(state => ({ comments: [comment, ...state.comments] }));
  },
}));
```

### Step 6: Create Widget

**File:** `components/widgets/CommentsWidget.tsx`

```tsx
import { useState } from 'react';
import { useCommentsStore } from '@/features/comments/store';

export function CommentsWidget({ issueId }: { issueId: string }) {
  const { comments, addComment } = useCommentsStore();
  const [content, setContent] = useState('');
  
  const handleSubmit = async () => {
    await addComment(issueId, content);
    setContent('');
  };
  
  return (
    <div>
      <h3>Comments</h3>
      
      <div className="mb-4">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a comment..."
        />
        <Button onClick={handleSubmit}>Post Comment</Button>
      </div>
      
      <div className="space-y-4">
        {comments.map(comment => (
          <div key={comment.id} className="border-l-2 pl-4">
            <div className="flex items-center gap-2 mb-1">
              <Avatar src={comment.user.avatar} size="sm" />
              <span className="font-medium">{comment.user.name}</span>
              <span className="text-sm text-gray-500">
                {formatDate(comment.createdAt)}
              </span>
            </div>
            <p>{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Step 7: Add to Issue Page

**File:** `components/pages/IssueDetailPage.tsx`

```tsx
import { CommentsWidget } from '@/components/widgets/CommentsWidget';

export function IssueDetailPage({ issueId }: { issueId: string }) {
  return (
    <div>
      {/* Issue details */}
      <IssueDetailWidget issueId={issueId} />
      
      {/* Comments section */}
      <CommentsWidget issueId={issueId} />
    </div>
  );
}
```

### Step 8: Add Validation

**File:** `lib/rules/validation.rules.ts`

```typescript
export const commentSchema = z.object({
  content: z.string()
    .min(1, 'Comment cannot be empty')
    .max(1000, 'Comment must be less than 1000 characters'),
});
```

### Step 9: Add Permissions

**File:** `lib/rules/permissions.rules.ts`

```typescript
export const canComment = (user: User, issue: Issue): boolean => {
  // All authenticated users can comment
  return !!user;
};

export const canDeleteComment = (user: User, comment: Comment): boolean => {
  // HOD or comment author
  return user.role === 'hod' || comment.userId === user.id;
};
```

### Step 10: Document

Add to `API-DOCS.md`, `CHANGELOG.md`.

### Step 11: Test

1. Add comment ✅
2. View comments ✅
3. Delete own comment ✅
4. Test validation
5. Test permissions

**Done!** ✅ Comments feature is complete.

---

## Summary

These workflows cover the most common development tasks in Cascade. For each workflow:

1. **Follow the architecture layers** (bottom-up)
2. **Update types first**
3. **Add validation rules**
4. **Update business logic (services)**
5. **Update UI (widgets)**
6. **Test thoroughly**
7. **Document changes**

**Need help?** Check [ARCHITECTURE.md](./ARCHITECTURE.md), [CONTRIBUTING.md](./CONTRIBUTING.md), or open an issue.

---

**Last Updated:** October 2025  
**Version:** 1.0.0

