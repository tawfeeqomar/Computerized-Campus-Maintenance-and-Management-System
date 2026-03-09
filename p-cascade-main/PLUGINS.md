# 🔌 Plugin System

**Guide for building and using plugins to extend Cascade (Future Feature)**

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Plugin Types](#plugin-types)
4. [Creating a Plugin](#creating-a-plugin)
5. [Plugin API](#plugin-api)
6. [Plugin Registry](#plugin-registry)
7. [Plugin Lifecycle](#plugin-lifecycle)
8. [Security](#security)
9. [Publishing Plugins](#publishing-plugins)
10. [Example Plugins](#example-plugins)

---

## Overview

### Status

**Current:** Not implemented  
**Planned:** v3.0.0 (Q4 2027)

### Vision

Enable developers to extend Cascade with custom functionality without modifying core code.

**Use Cases:**
- Custom issue fields
- Third-party integrations (Slack, Teams)
- Custom reports
- Automation rules
- Custom UI components

---

## Architecture

### Plugin System Design

```
┌─────────────────────────────────────┐
│         Cascade Core                │
│  ┌───────────────────────────────┐ │
│  │    Plugin Manager              │ │
│  │  - Load plugins                │ │
│  │  - Register hooks              │ │
│  │  - Manage lifecycle            │ │
│  └───────────────────────────────┘ │
│                ↓                    │
│  ┌─────────┬─────────┬─────────┐  │
│  │ Plugin  │ Plugin  │ Plugin  │  │
│  │    A    │    B    │    C    │  │
│  └─────────┴─────────┴─────────┘  │
└─────────────────────────────────────┘
```

### Plugin Structure

```
my-cascade-plugin/
├── package.json
├── README.md
├── src/
│   ├── index.ts          # Plugin entry point
│   ├── hooks.ts          # Hook implementations
│   ├── components/       # UI components (optional)
│   ├── api/             # API routes (optional)
│   └── config.ts        # Plugin configuration
├── manifest.json        # Plugin metadata
└── LICENSE
```

---

## Plugin Types

### 1. Feature Plugins

Add new features to Cascade.

**Examples:**
- Comments plugin
- Attachments plugin
- Voting system plugin

### 2. Integration Plugins

Connect Cascade to external services.

**Examples:**
- Slack notifications
- JIRA sync
- Email integration

### 3. UI Plugins

Add custom UI components or pages.

**Examples:**
- Custom dashboard widgets
- Advanced charts
- Calendar view

### 4. Automation Plugins

Automate workflows and actions.

**Examples:**
- Auto-assign based on rules
- Auto-close stale issues
- Scheduled reports

---

## Creating a Plugin

### Step 1: Initialize Plugin

```bash
npx create-cascade-plugin my-plugin

cd my-plugin
npm install
```

### Step 2: Plugin Manifest

**File:** `manifest.json`

```json
{
  "name": "cascade-plugin-slack",
  "version": "1.0.0",
  "displayName": "Slack Notifications",
  "description": "Send issue notifications to Slack",
  "author": "Your Name <email@example.com>",
  "homepage": "https://github.com/yourname/cascade-plugin-slack",
  "license": "MIT",
  
  "cascade": {
    "minVersion": "3.0.0",
    "maxVersion": "4.0.0"
  },
  
  "capabilities": {
    "hooks": ["issue.created", "issue.updated"],
    "api": true,
    "ui": false,
    "database": false
  },
  
  "configuration": {
    "webhookUrl": {
      "type": "string",
      "required": true,
      "description": "Slack webhook URL"
    },
    "channel": {
      "type": "string",
      "default": "#cascade",
      "description": "Slack channel"
    }
  },
  
  "permissions": [
    "issues:read",
    "issues:write",
    "webhooks:send"
  ]
}
```

### Step 3: Plugin Entry Point

**File:** `src/index.ts`

```typescript
import type { CascadePlugin, PluginContext } from '@cascade/plugin-sdk';

export default class SlackPlugin implements CascadePlugin {
  private context!: PluginContext;
  
  // Called when plugin is loaded
  async onLoad(context: PluginContext): Promise<void> {
    this.context = context;
    
    console.log('Slack plugin loaded');
    
    // Register hooks
    context.hooks.on('issue.created', this.handleIssueCreated.bind(this));
    context.hooks.on('issue.updated', this.handleIssueUpdated.bind(this));
  }
  
  // Called when plugin is unloaded
  async onUnload(): Promise<void> {
    console.log('Slack plugin unloaded');
  }
  
  // Hook implementations
  private async handleIssueCreated(issue: Issue): Promise<void> {
    const config = this.context.config;
    
    await fetch(config.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: config.channel,
        text: `New issue created: ${issue.title}`,
        attachments: [{
          color: '#3b82f6',
          fields: [
            { title: 'Status', value: issue.status, short: true },
            { title: 'Priority', value: issue.priority, short: true },
            { title: 'Room', value: issue.room, short: true },
          ],
        }],
      }),
    });
  }
  
  private async handleIssueUpdated(issue: Issue, changes: Partial<Issue>): Promise<void> {
    // Send update notification
    // ...
  }
}
```

---

## Plugin API

### Available Hooks

```typescript
// Core hooks
context.hooks.on('issue.created', (issue) => {});
context.hooks.on('issue.updated', (issue, changes) => {});
context.hooks.on('issue.deleted', (issueId) => {});
context.hooks.on('issue.statusChanged', (issue, oldStatus, newStatus) => {});

// Comment hooks
context.hooks.on('comment.created', (comment) => {});
context.hooks.on('comment.updated', (comment) => {});

// User hooks
context.hooks.on('user.login', (user) => {});
context.hooks.on('user.logout', (user) => {});

// System hooks
context.hooks.on('app.started', () => {});
context.hooks.on('app.shutdown', () => {});
```

### Context API

```typescript
interface PluginContext {
  // Configuration
  config: PluginConfig;
  
  // Hooks
  hooks: {
    on(event: string, handler: Function): void;
    off(event: string, handler: Function): void;
    emit(event: string, ...args: any[]): void;
  };
  
  // Database
  db: {
    query<T>(sql: string, params?: any[]): Promise<T[]>;
    insert(table: string, data: any): Promise<any>;
    update(table: string, id: string, data: any): Promise<void>;
    delete(table: string, id: string): Promise<void>;
  };
  
  // HTTP
  http: {
    get(url: string, options?: any): Promise<Response>;
    post(url: string, data: any, options?: any): Promise<Response>;
  };
  
  // Storage
  storage: {
    get(key: string): Promise<any>;
    set(key: string, value: any): Promise<void>;
    delete(key: string): Promise<void>;
  };
  
  // Logger
  logger: {
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
  };
  
  // Utilities
  utils: {
    formatDate(date: Date): string;
    generateId(): string;
    encrypt(data: string): string;
    decrypt(data: string): string;
  };
}
```

---

## Plugin Registry

### Installing Plugins

```bash
# From npm
npm install @cascade/plugin-slack

# From file
npm install ./path/to/plugin
```

### Enabling Plugins

**File:** `cascade.config.ts`

```typescript
export default {
  plugins: [
    {
      name: '@cascade/plugin-slack',
      enabled: true,
      config: {
        webhookUrl: process.env.SLACK_WEBHOOK_URL,
        channel: '#cascade',
      },
    },
    {
      name: '@cascade/plugin-jira',
      enabled: false,  // Disabled
    },
  ],
};
```

### Plugin Manager UI

Manage plugins via web interface:

```
Settings → Plugins
├── Installed (5)
│   ├── Slack Notifications [enabled]
│   ├── Email Alerts [enabled]
│   └── JIRA Sync [disabled]
├── Available (23)
│   ├── Teams Integration
│   └── Calendar View
└── Upload Plugin
```

---

## Plugin Lifecycle

### Lifecycle Methods

```typescript
export default class MyPlugin implements CascadePlugin {
  // 1. Plugin loaded into memory
  async onLoad(context: PluginContext): Promise<void> {
    // Initialize plugin
  }
  
  // 2. Plugin activated (if enabled)
  async onActivate(): Promise<void> {
    // Start listening to hooks
    // Register API routes
  }
  
  // 3. Plugin deactivated (if disabled)
  async onDeactivate(): Promise<void> {
    // Stop listeners
    // Cleanup resources
  }
  
  // 4. Plugin unloaded from memory
  async onUnload(): Promise<void> {
    // Final cleanup
  }
  
  // 5. Configuration changed
  async onConfigChange(newConfig: PluginConfig): Promise<void> {
    // React to config changes
  }
}
```

### State Transitions

```
[Installed] → [Loaded] → [Activated] → [Running]
     ↓           ↓           ↓
[Uninstalled] ← [Unloaded] ← [Deactivated]
```

---

## Security

### Permissions System

```typescript
// manifest.json
{
  "permissions": [
    "issues:read",      // Read issues
    "issues:write",     // Create/update issues
    "users:read",       // Read user data
    "webhooks:send",    // Send webhooks
    "files:read",       // Read files
    "files:write",      // Upload files
    "admin:all"         // Full admin access (dangerous!)
  ]
}
```

### Sandboxing

Plugins run in isolated environments:

- ✅ Cannot access core code directly
- ✅ Cannot access other plugins
- ✅ Cannot access filesystem (except via API)
- ✅ Rate-limited API calls
- ✅ Memory limits

### Code Review

All plugins in official registry are manually reviewed:

- Security audit
- Code quality check
- Documentation review
- Testing verification

---

## Publishing Plugins

### 1. Build Plugin

```bash
npm run build
```

### 2. Test Locally

```bash
npm link
cd /path/to/cascade
npm link @yourname/cascade-plugin-slack
```

### 3. Publish to npm

```bash
npm publish --access public
```

### 4. Submit to Plugin Registry

```bash
# Submit for review
npx cascade-plugin submit

# After approval, plugin appears in official registry
```

### 5. Versioning

Follow semantic versioning:

- **Patch** (1.0.x): Bug fixes
- **Minor** (1.x.0): New features (backward compatible)
- **Major** (x.0.0): Breaking changes

---

## Example Plugins

### Example 1: Priority Auto-Assignment

```typescript
// cascade-plugin-auto-assign/src/index.ts
export default class AutoAssignPlugin implements CascadePlugin {
  async onLoad(context: PluginContext): Promise<void> {
    context.hooks.on('issue.created', async (issue: Issue) => {
      // Auto-assign based on priority
      if (issue.priority === 'urgent') {
        const assignee = await this.getAvailableEngineer(context);
        
        await context.db.update('issues', issue.id, {
          assignedTo: assignee.id,
        });
        
        context.logger.info(`Auto-assigned urgent issue to ${assignee.name}`);
      }
    });
  }
  
  private async getAvailableEngineer(context: PluginContext) {
    // Logic to find available engineer
    return await context.db.query(
      'SELECT * FROM users WHERE role = ? AND status = ? LIMIT 1',
      ['engineer', 'available']
    );
  }
}
```

### Example 2: Custom Field Plugin

```typescript
// cascade-plugin-custom-fields/src/index.ts
export default class CustomFieldsPlugin implements CascadePlugin {
  async onLoad(context: PluginContext): Promise<void> {
    // Register custom field
    context.registry.registerField({
      name: 'buildingFloor',
      type: 'number',
      label: 'Floor',
      min: 1,
      max: 10,
    });
    
    // Hook into issue creation
    context.hooks.on('issue.beforeCreate', (issue: Issue) => {
      // Validate custom field
      if (issue.customFields?.buildingFloor < 1) {
        throw new Error('Floor must be at least 1');
      }
    });
  }
}
```

### Example 3: Analytics Plugin

```typescript
// cascade-plugin-analytics/src/index.ts
export default class AnalyticsPlugin implements CascadePlugin {
  async onLoad(context: PluginContext): Promise<void> {
    // Track issue creation
    context.hooks.on('issue.created', (issue: Issue) => {
      this.trackEvent('issue_created', {
        department: issue.department,
        priority: issue.priority,
      });
    });
    
    // Register API route
    context.api.get('/analytics/dashboard', async (req, res) => {
      const stats = await this.getAnalytics(context);
      res.json(stats);
    });
    
    // Register UI component
    context.ui.registerWidget('analytics-chart', {
      component: () => import('./components/AnalyticsChart'),
      position: 'dashboard-top',
    });
  }
  
  private async trackEvent(event: string, data: any) {
    // Send to analytics service
  }
  
  private async getAnalytics(context: PluginContext) {
    // Calculate analytics
  }
}
```

---

## Plugin Development Tools

### Plugin SDK

```bash
npm install --save-dev @cascade/plugin-sdk
```

```typescript
import { CascadePlugin, PluginContext } from '@cascade/plugin-sdk';
import { Issue, User } from '@cascade/plugin-sdk/types';
```

### Testing

```bash
npm install --save-dev @cascade/plugin-test-utils
```

```typescript
import { createTestContext } from '@cascade/plugin-test-utils';

describe('SlackPlugin', () => {
  it('should send notification on issue creation', async () => {
    const context = createTestContext();
    const plugin = new SlackPlugin();
    
    await plugin.onLoad(context);
    
    const issue = { id: '1', title: 'Test' };
    await context.hooks.emit('issue.created', issue);
    
    expect(context.http.post).toHaveBeenCalledWith(
      expect.stringContaining('slack.com'),
      expect.anything()
    );
  });
});
```

---

## Official Plugins

### Core Plugins (Maintained by Cascade Team)

| Plugin | Description | Status |
|--------|-------------|--------|
| @cascade/plugin-slack | Slack notifications | ✅ Available |
| @cascade/plugin-teams | Microsoft Teams integration | ✅ Available |
| @cascade/plugin-email | Email notifications | ✅ Available |
| @cascade/plugin-jira | JIRA sync | 🔨 In Development |
| @cascade/plugin-analytics | Advanced analytics | 📋 Planned |

### Community Plugins

Browse at: [cascade.com/plugins](https://cascade.com/plugins)

---

## Resources

- [Plugin SDK Documentation](https://docs.cascade.com/plugins/sdk)
- [Plugin Examples](https://github.com/cascade/plugins)
- [Plugin Development Guide](https://docs.cascade.com/plugins/guide)
- [Plugin API Reference](https://docs.cascade.com/plugins/api)

---

**Last Updated:** October 2025  
**Version:** 3.0.0 (Planned)  
**Status:** Design Phase

