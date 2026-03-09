# 📖 Glossary

Technical terms and definitions used in Cascade.

---

## A

### API (Application Programming Interface)
A set of endpoints that allow external applications to interact with Cascade programmatically.

### API Adapter
A class that implements the StorageAdapter interface for communicating with a backend API instead of using localStorage.

### Authentication
The process of verifying a user's identity (who they are).

### Authorization
The process of determining what an authenticated user is allowed to do (permissions).

---

## B

### Backend
The server-side part of the application that handles data processing, storage, and business logic.

### Bcrypt
A password hashing algorithm used to securely store user passwords.

### Business Logic
The code that implements the actual rules and operations of the application (e.g., calculating statistics, validating data).

### Bundle
The compiled JavaScript code that is sent to the browser.

---

## C

### Circuit Breaker
A pattern that prevents cascading failures by stopping requests to a failing service temporarily.

### CORS (Cross-Origin Resource Sharing)
A security mechanism that allows or restricts requests from different domains.

### CRUD
Create, Read, Update, Delete - the four basic operations on data.

### CSR (Client-Side Rendering)
Rendering web pages in the browser using JavaScript.

### CSS (Cascading Style Sheets)
The language used to style HTML elements.

---

## D

### Database Migration
A versioned change to the database schema (e.g., adding a table, modifying a column).

### Dependency Injection
A design pattern where dependencies are provided to a class/function rather than created inside it.

### DevTools
Browser tools for debugging web applications.

### Docker
A platform for running applications in isolated containers.

---

## E

### E2E Testing (End-to-End Testing)
Testing the complete application flow from start to finish, simulating real user interactions.

### Environment Variable
Configuration values stored outside the code (e.g., API keys, database URLs).

### ESLint
A tool for finding and fixing problems in JavaScript/TypeScript code.

---

## F

### Frontend
The client-side part of the application that users interact with directly.

### Feature Store
A Zustand store that manages state for a specific feature (e.g., auth, posts).

---

## G

### GraphQL
A query language for APIs (alternative to REST).

---

## H

### HOC (Higher-Order Component)
A React pattern for reusing component logic.

### HOD (Head of Department)
One of the three user roles in Cascade with elevated permissions.

### Hydration
The process of attaching React event listeners to server-rendered HTML.

---

## I

### Integration Testing
Testing multiple units working together (e.g., presenter + service + store).

### Issue
A campus problem or request reported by a user (also called "post" in code).

---

## J

### JWT (JSON Web Token)
A secure way to transmit information between parties as a JSON object, commonly used for authentication.

---

## L

### Layer
A level in the architecture with a specific responsibility (Cascade has 7 layers).

### localStorage
Browser storage that persists data across sessions (used in development mode).

### Linter
A tool that analyzes code for potential errors and style issues.

---

## M

### Middleware
Code that runs before route handlers to perform tasks like authentication or logging.

### Memoization
Caching the result of expensive function calls to improve performance.

### Migration
The process of moving from one system to another, or updating a database schema.

---

## N

### Next.js
The React framework used by Cascade for building full-stack applications.

---

## O

### ORM (Object-Relational Mapping)
A tool that lets you interact with databases using code instead of SQL (Cascade uses Prisma).

---

## P

### Presenter
A hook that coordinates data preparation for a view by calling services, checking rules, and formatting data.

### Prisma
The TypeScript ORM used by Cascade for database access.

### Props
Properties passed to React components.

---

## R

### RBAC (Role-Based Access Control)
A permission system where users are assigned roles (student, HOD, department) that determine what they can do.

### React
The JavaScript library used by Cascade for building user interfaces.

### Redux
A state management library (Cascade uses Zustand instead).

### Registry
A configuration system that defines things like available views, form fields, and navigation.

### Repository
The git repository containing the code.

### REST (Representational State Transfer)
An architectural style for APIs using HTTP methods (GET, POST, PUT, DELETE).

### Route
A URL path that maps to a specific page or API endpoint.

### Rules Engine
A system that makes decisions based on predefined rules (e.g., permission checks, validation).

---

## S

### S3 (Simple Storage Service)
Amazon's cloud storage service (used for storing images).

### Schema
The structure/definition of data (e.g., database tables, validation rules).

### Semantic Versioning
A versioning system using MAJOR.MINOR.PATCH (e.g., 1.2.3).

### Sentry
An error tracking service used by Cascade to monitor and debug issues.

### Service
A module containing pure business logic functions (no UI dependencies).

### SSR (Server-Side Rendering)
Rendering web pages on the server before sending them to the browser.

### State
Data that can change over time and affects what is displayed to the user.

### Storage Adapter
An interface for saving and loading data, with implementations for localStorage and API.

---

## T

### Tailwind CSS
A utility-first CSS framework used by Cascade for styling.

### Type Safety
Using TypeScript's type system to catch errors at compile time instead of runtime.

### TypeScript
A typed superset of JavaScript that compiles to plain JavaScript.

---

## U

### Unit Testing
Testing individual functions or components in isolation.

### UI (User Interface)
The visual part of the application that users interact with.

### UX (User Experience)
How users feel when interacting with the application.

---

## V

### Validation
Checking that data meets certain requirements (e.g., email format, minimum length).

### Vercel
A cloud platform for deploying Next.js applications.

### View
A page or screen that users see (e.g., home view, account view).

### View Model
Data prepared by a presenter specifically for displaying in a view.

---

## W

### Webhook
An HTTP callback that sends real-time data to other applications when events occur.

### Widget
A reusable, self-contained UI component (e.g., ProfileWidget, StatisticsWidget).

---

## Z

### Zod
A TypeScript-first schema validation library used by Cascade.

### Zustand
A lightweight state management library used by Cascade instead of Redux.

---

## Cascade-Specific Terms

### 7-Layer Architecture
Cascade's architectural pattern with distinct layers for storage, state, services, rules, presenters, pages, and widgets.

### Cascade
The name of this application, representing how data flows through layers like a waterfall.

### Demo Credentials
Pre-configured test accounts for development (student, HOD, department).

### Post
An issue or problem reported in the system (used interchangeably with "issue").

### Refactored Architecture
The new, improved architecture with proper layer separation (vs. the old mixed architecture).

---

## Acronyms Quick Reference

| Acronym | Full Name |
|---------|-----------|
| API | Application Programming Interface |
| CORS | Cross-Origin Resource Sharing |
| CRUD | Create, Read, Update, Delete |
| CSS | Cascading Style Sheets |
| E2E | End-to-End |
| HOC | Higher-Order Component |
| HOD | Head of Department |
| JWT | JSON Web Token |
| ORM | Object-Relational Mapping |
| RBAC | Role-Based Access Control |
| REST | Representational State Transfer |
| S3 | Simple Storage Service (AWS) |
| SSR | Server-Side Rendering |
| UI | User Interface |
| UX | User Experience |

---

**Don't see a term?** Add it by submitting a PR!

