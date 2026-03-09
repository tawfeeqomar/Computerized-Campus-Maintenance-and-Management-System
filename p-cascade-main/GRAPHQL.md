# 🔮 GraphQL API

**Complete guide for Cascade's GraphQL API (Future Feature)**

---

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Schema](#schema)
4. [Queries](#queries)
5. [Mutations](#mutations)
6. [Subscriptions](#subscriptions)
7. [Authentication](#authentication)
8. [Error Handling](#error-handling)
9. [Best Practices](#best-practices)
10. [Migration from REST](#migration-from-rest)

---

## Overview

### Status

**Current:** REST API only  
**Planned:** GraphQL API in v3.0.0 (Q4 2027)

### Why GraphQL?

**Advantages:**
- **Flexible queries**: Request exactly what you need
- **Single endpoint**: `/api/graphql`
- **Strongly typed**: Auto-generated TypeScript types
- **Real-time**: Built-in subscriptions
- **Self-documenting**: Introspection

**Trade-offs:**
- More complex setup
- Potential N+1 query problems (solved with DataLoader)
- Larger learning curve

---

## Getting Started

### Endpoint

```
POST https://cascade.com/api/graphql
```

### Playground

GraphQL Playground available at:
```
https://cascade.com/api/graphql/playground
```

### Authentication

```http
POST /api/graphql
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "query": "query { ... }"
}
```

---

## Schema

### Type Definitions

```graphql
# User
type User {
  id: ID!
  username: String!
  name: String!
  email: String!
  avatar: String
  role: UserRole!
  department: Department!
  createdAt: DateTime!
  updatedAt: DateTime!
  
  # Relations
  issues: [Issue!]!
  comments: [Comment!]!
}

enum UserRole {
  STUDENT
  HOD
  DEPARTMENT
  MAINTENANCE
}

# Issue
type Issue {
  id: ID!
  title: String!
  description: String!
  status: IssueStatus!
  priority: IssuePriority!
  room: String!
  department: Department!
  createdAt: DateTime!
  updatedAt: DateTime!
  
  # Relations
  createdBy: User!
  assignedTo: User
  comments: [Comment!]!
  attachments: [Attachment!]!
}

enum IssueStatus {
  PENDING
  INVESTIGATING
  IN_PROGRESS
  RESOLVED
  CLOSED
  REJECTED
}

enum IssuePriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

# Comment
type Comment {
  id: ID!
  content: String!
  createdAt: DateTime!
  updatedAt: DateTime!
  
  # Relations
  issue: Issue!
  author: User!
}

# Attachment
type Attachment {
  id: ID!
  filename: String!
  url: String!
  size: Int!
  mimeType: String!
  createdAt: DateTime!
  
  # Relations
  issue: Issue!
}

# Department
enum Department {
  CS
  EE
  ME
  CE
  EC
}

# Pagination
type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type IssueConnection {
  edges: [IssueEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type IssueEdge {
  cursor: String!
  node: Issue!
}

# Statistics
type Statistics {
  totalIssues: Int!
  pendingIssues: Int!
  resolvedIssues: Int!
  averageResolutionTime: Float!
  issuesByStatus: [StatusCount!]!
  issuesByDepartment: [DepartmentCount!]!
}

type StatusCount {
  status: IssueStatus!
  count: Int!
}

type DepartmentCount {
  department: Department!
  count: Int!
}

# Custom scalars
scalar DateTime
scalar Upload
```

---

## Queries

### Root Query Type

```graphql
type Query {
  # User queries
  me: User!
  user(id: ID!): User
  users(
    role: UserRole
    department: Department
    first: Int
    after: String
  ): UserConnection!
  
  # Issue queries
  issue(id: ID!): Issue
  issues(
    status: IssueStatus
    priority: IssuePriority
    department: Department
    search: String
    first: Int = 20
    after: String
  ): IssueConnection!
  
  myIssues(
    status: IssueStatus
    first: Int = 20
    after: String
  ): IssueConnection!
  
  # Statistics
  statistics(
    department: Department
    startDate: DateTime
    endDate: DateTime
  ): Statistics!
  
  # Search
  search(query: String!): SearchResult!
}

type SearchResult {
  issues: [Issue!]!
  users: [User!]!
}
```

### Example: Get Issue

```graphql
query GetIssue($id: ID!) {
  issue(id: $id) {
    id
    title
    description
    status
    priority
    room
    createdAt
    createdBy {
      id
      name
      avatar
    }
    comments {
      id
      content
      createdAt
      author {
        name
        avatar
      }
    }
  }
}
```

**Variables:**
```json
{
  "id": "issue-123"
}
```

**Response:**
```json
{
  "data": {
    "issue": {
      "id": "issue-123",
      "title": "Broken projector in Room 204",
      "description": "The projector is not turning on...",
      "status": "PENDING",
      "priority": "HIGH",
      "room": "204",
      "createdAt": "2025-10-23T10:30:00Z",
      "createdBy": {
        "id": "user-1",
        "name": "John Doe",
        "avatar": "https://..."
      },
      "comments": [
        {
          "id": "comment-1",
          "content": "I'll check it out",
          "createdAt": "2025-10-23T11:00:00Z",
          "author": {
            "name": "Jane Smith",
            "avatar": "https://..."
          }
        }
      ]
    }
  }
}
```

### Example: List Issues (Paginated)

```graphql
query ListIssues(
  $status: IssueStatus
  $first: Int = 20
  $after: String
) {
  issues(status: $status, first: $first, after: $after) {
    edges {
      cursor
      node {
        id
        title
        status
        priority
        createdAt
        createdBy {
          name
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
    totalCount
  }
}
```

**Variables:**
```json
{
  "status": "PENDING",
  "first": 10
}
```

### Example: Get Statistics

```graphql
query GetStatistics($department: Department) {
  statistics(department: $department) {
    totalIssues
    pendingIssues
    resolvedIssues
    averageResolutionTime
    issuesByStatus {
      status
      count
    }
  }
}
```

---

## Mutations

### Root Mutation Type

```graphql
type Mutation {
  # Authentication
  login(username: String!, password: String!): AuthPayload!
  logout: Boolean!
  
  # Issue mutations
  createIssue(input: CreateIssueInput!): Issue!
  updateIssue(id: ID!, input: UpdateIssueInput!): Issue!
  deleteIssue(id: ID!): Boolean!
  
  # Comment mutations
  createComment(issueId: ID!, content: String!): Comment!
  updateComment(id: ID!, content: String!): Comment!
  deleteComment(id: ID!): Boolean!
  
  # Attachment mutations
  uploadAttachment(issueId: ID!, file: Upload!): Attachment!
  deleteAttachment(id: ID!): Boolean!
}

# Input types
input CreateIssueInput {
  title: String!
  description: String!
  priority: IssuePriority!
  room: String!
  department: Department!
}

input UpdateIssueInput {
  title: String
  description: String
  status: IssueStatus
  priority: IssuePriority
  assignedToId: ID
}

# Payload types
type AuthPayload {
  token: String!
  user: User!
}
```

### Example: Create Issue

```graphql
mutation CreateIssue($input: CreateIssueInput!) {
  createIssue(input: $input) {
    id
    title
    status
    createdAt
    createdBy {
      name
    }
  }
}
```

**Variables:**
```json
{
  "input": {
    "title": "Broken projector in Room 204",
    "description": "The projector is not turning on when I press the power button.",
    "priority": "HIGH",
    "room": "204",
    "department": "CS"
  }
}
```

**Response:**
```json
{
  "data": {
    "createIssue": {
      "id": "issue-456",
      "title": "Broken projector in Room 204",
      "status": "PENDING",
      "createdAt": "2025-10-23T14:30:00Z",
      "createdBy": {
        "name": "John Doe"
      }
    }
  }
}
```

### Example: Update Issue

```graphql
mutation UpdateIssue($id: ID!, $input: UpdateIssueInput!) {
  updateIssue(id: $id, input: $input) {
    id
    status
    updatedAt
  }
}
```

**Variables:**
```json
{
  "id": "issue-456",
  "input": {
    "status": "RESOLVED"
  }
}
```

### Example: Add Comment

```graphql
mutation AddComment($issueId: ID!, $content: String!) {
  createComment(issueId: $issueId, content: $content) {
    id
    content
    createdAt
    author {
      name
    }
  }
}
```

---

## Subscriptions

### Real-Time Updates

```graphql
type Subscription {
  # Issue subscriptions
  issueCreated(department: Department): Issue!
  issueUpdated(id: ID!): Issue!
  issueDeleted: ID!
  
  # Comment subscriptions
  commentAdded(issueId: ID!): Comment!
  
  # Notification subscriptions
  notification: Notification!
}

type Notification {
  id: ID!
  type: NotificationType!
  message: String!
  createdAt: DateTime!
  relatedIssue: Issue
}

enum NotificationType {
  ISSUE_ASSIGNED
  ISSUE_UPDATED
  COMMENT_ADDED
  ISSUE_RESOLVED
}
```

### Example: Subscribe to Issue Updates

```graphql
subscription OnIssueUpdated($id: ID!) {
  issueUpdated(id: $id) {
    id
    status
    updatedAt
    comments {
      id
      content
    }
  }
}
```

**Client (React):**

```typescript
import { useSubscription } from '@apollo/client';

function IssueDetail({ issueId }) {
  const { data, loading } = useSubscription(ISSUE_UPDATED_SUBSCRIPTION, {
    variables: { id: issueId },
  });
  
  if (loading) return <p>Loading...</p>;
  
  return (
    <div>
      <h1>{data.issueUpdated.status}</h1>
      {/* Auto-updates when issue changes */}
    </div>
  );
}
```

---

## Authentication

### Login

```graphql
mutation Login($username: String!, $password: String!) {
  login(username: $username, password: $password) {
    token
    user {
      id
      name
      role
    }
  }
}
```

### Using Token

```typescript
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: 'https://cascade.com/api/graphql',
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('auth_token');
  
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    }
  };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
```

---

## Error Handling

### Error Format

```json
{
  "errors": [
    {
      "message": "You are not authorized to access this issue",
      "extensions": {
        "code": "FORBIDDEN",
        "field": "issue",
        "issueId": "issue-123"
      },
      "path": ["issue"],
      "locations": [{ "line": 2, "column": 3 }]
    }
  ],
  "data": null
}
```

### Error Codes

| Code | Description |
|------|-------------|
| `UNAUTHENTICATED` | Not logged in |
| `FORBIDDEN` | No permission |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Invalid input |
| `INTERNAL_ERROR` | Server error |

### Client-Side Handling

```typescript
import { ApolloError } from '@apollo/client';

function handleGraphQLError(error: ApolloError) {
  if (error.graphQLErrors) {
    error.graphQLErrors.forEach(({ message, extensions }) => {
      if (extensions?.code === 'UNAUTHENTICATED') {
        // Redirect to login
        router.push('/login');
      } else if (extensions?.code === 'FORBIDDEN') {
        // Show permission error
        toast.error('You do not have permission');
      }
    });
  }
  
  if (error.networkError) {
    toast.error('Network error. Please try again.');
  }
}
```

---

## Best Practices

### 1. Request Only What You Need

```graphql
# ❌ Bad: Overfetching
query {
  issues {
    id
    title
    description
    status
    priority
    room
    department
    createdAt
    updatedAt
    createdBy {
      id
      username
      name
      email
      avatar
      role
      department
    }
    # ... and many more fields
  }
}

# ✅ Good: Request only needed fields
query {
  issues {
    id
    title
    status
    createdBy {
      name
      avatar
    }
  }
}
```

### 2. Use Fragments

```graphql
# Define fragment
fragment IssueCard on Issue {
  id
  title
  status
  priority
  createdAt
  createdBy {
    name
    avatar
  }
}

# Reuse in queries
query GetIssues {
  issues {
    ...IssueCard
  }
}

query GetIssue($id: ID!) {
  issue(id: $id) {
    ...IssueCard
    description
    comments {
      id
      content
    }
  }
}
```

### 3. Use Variables

```graphql
# ❌ Bad: Inline values
query {
  issue(id: "issue-123") {
    title
  }
}

# ✅ Good: Use variables
query GetIssue($id: ID!) {
  issue(id: $id) {
    title
  }
}
```

### 4. Pagination

```graphql
# Use cursor-based pagination
query GetIssues($first: Int!, $after: String) {
  issues(first: $first, after: $after) {
    edges {
      node {
        id
        title
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

---

## Migration from REST

### REST vs GraphQL

| Feature | REST | GraphQL |
|---------|------|---------|
| Endpoints | Multiple (`/api/issues`, `/api/users`) | Single (`/api/graphql`) |
| Over-fetching | Common | Rare |
| Under-fetching | Common (N+1) | Rare |
| Versioning | URL (`/api/v1`, `/api/v2`) | Schema evolution |
| Documentation | Manual (Swagger) | Auto-generated |
| Real-time | WebSocket (separate) | Built-in (subscriptions) |

### Migration Strategy

#### Phase 1: Parallel APIs (v3.0)

```
REST API (v2): /api/v2/*  ← Existing
GraphQL API:   /api/graphql  ← New
```

Both APIs available, clients can migrate gradually.

#### Phase 2: Deprecate REST (v3.1)

```
REST API (v2): /api/v2/*  ← Deprecated
GraphQL API:   /api/graphql  ← Recommended
```

REST API still works but deprecated.

#### Phase 3: GraphQL Only (v4.0)

```
REST API: Removed
GraphQL API: /api/graphql  ← Only API
```

---

## Client Setup

### Apollo Client (React)

```bash
npm install @apollo/client graphql
```

```typescript
// lib/apollo-client.ts
import { ApolloClient, InMemoryCache } from '@apollo/client';

export const client = new ApolloClient({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_URL,
  cache: new InMemoryCache(),
});
```

```typescript
// app/layout.tsx
import { ApolloProvider } from '@apollo/client';
import { client } from '@/lib/apollo-client';

export default function RootLayout({ children }) {
  return (
    <ApolloProvider client={client}>
      {children}
    </ApolloProvider>
  );
}
```

```typescript
// components/IssueList.tsx
import { useQuery, gql } from '@apollo/client';

const GET_ISSUES = gql`
  query GetIssues {
    issues {
      id
      title
      status
    }
  }
`;

export function IssueList() {
  const { loading, error, data } = useQuery(GET_ISSUES);
  
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;
  
  return (
    <div>
      {data.issues.map((issue) => (
        <div key={issue.id}>{issue.title}</div>
      ))}
    </div>
  );
}
```

---

## Resources

- [GraphQL Official Docs](https://graphql.org/)
- [Apollo Client Docs](https://www.apollographql.com/docs/react/)
- [GraphQL Playground](https://github.com/graphql/graphql-playground)
- [How to GraphQL](https://www.howtographql.com/)

---

**Last Updated:** October 2025  
**Version:** 3.0.0 (Planned)  
**Status:** Design Phase

