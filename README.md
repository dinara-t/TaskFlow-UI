# TaskFlow UI

> **React + TypeScript frontend for TaskFlow, a team task management platform.**
>
> This UI is the client application for a Spring Boot + MySQL API. It demonstrates authenticated frontend workflows, typed API integration, reusable components, protected routing, CRUD forms, filtering, pagination, and a roadmap toward a polished SaaS-style productivity product.

## Product overview

TaskFlow is being built as a portfolio-ready team task management platform.

Current UI capabilities include:

- Authentication screens for login and registration.
- JWT-backed auth state stored in local storage.
- Protected application routes.
- Team workspace screen.
- Team-aware project screen.
- Task dashboard with filtering, sorting, pagination, task creation, editing, archiving, completion updates, and duplication.
- Category management screen.
- Project management screen.
- Typed service layer for API requests.
- Shared UI components and reusable form patterns.
- Tailwind-based custom styling.
- Vitest and React Testing Library setup.
- GitHub Actions CI for linting, tests, and production build.

## Why this project is recruiter-relevant

This is not just a static React demo. The frontend is integrated with a real authenticated backend and shows practical skills that employers expect in production web applications:

- Building a typed React application with TypeScript.
- Using protected routing and auth context.
- Integrating with JWT-secured APIs.
- Managing asynchronous loading/error/submission states.
- Designing reusable form and list components.
- Building filter-heavy data screens.
- Handling pagination and query state.
- Structuring services, DTO types, pages, components, hooks, and utilities clearly.
- Maintaining quality checks with linting, unit/component tests, and CI.

## Tech stack

| Area | Technology |
| --- | --- |
| UI framework | React 19 |
| Language | TypeScript |
| Build tool | Vite |
| Routing | React Router 7 |
| Styling | Tailwind CSS |
| Tests | Vitest, React Testing Library, Jest DOM |
| Linting | ESLint, TypeScript ESLint, React Hooks plugin |
| CI | GitHub Actions |
| API integration | Native `fetch` wrapped in typed service modules |

## Application architecture

```mermaid
flowchart TD
    APP[App.tsx Routes] --> LAYOUT[Layout]
    APP --> AUTH_PROVIDER[AuthProvider]
    AUTH_PROVIDER --> STORAGE[auth-storage localStorage]
    LAYOUT --> PAGES[Pages]

    PAGES --> TASKS[TasksPage]
    PAGES --> TEAMS[TeamsPage]
    PAGES --> PROJECTS[ProjectsPage]
    PAGES --> CATEGORIES[CategoriesPage]
    PAGES --> LOGIN[LoginPage]
    PAGES --> REGISTER[RegisterPage]

    TASKS --> COMPONENTS[Reusable Components]
    PROJECTS --> SERVICES[Typed API Services]
    TEAMS --> SERVICES
    CATEGORIES --> SERVICES
    LOGIN --> SERVICES
    REGISTER --> SERVICES

    SERVICES --> HTTP[http-client]
    HTTP --> API[Spring Boot API]
```

## Frontend-to-backend flow

```mermaid
sequenceDiagram
    participant User
    participant UI as React UI
    participant Auth as AuthContext
    participant Store as localStorage
    participant API as Spring Boot API

    User->>UI: submit login form
    UI->>API: POST /api/auth/login
    API-->>UI: token + user
    UI->>Auth: store authenticated state
    Auth->>Store: save taskflow_token + taskflow_user

    User->>UI: open protected page
    UI->>Auth: check isAuthenticated
    UI->>API: GET /api/tasks/paged with Bearer token
    API-->>UI: paginated task data
    UI-->>User: render dashboard
```

## Route map

```mermaid
flowchart LR
    ROOT[/ /] --> TEAMS[/teams]
    ROOT --> LOGIN[/login]
    ROOT --> REGISTER[/register]

    PROTECTED[ProtectedRoute] --> TEAMS
    PROTECTED --> TASKS[/tasks]
    PROTECTED --> PROJECTS[/projects]
    PROTECTED --> CATEGORIES[/categories]

    WILDCARD[*] --> NOTFOUND[NotFoundPage]
```

Current routes:

| Route | Protection | Purpose |
| --- | --- | --- |
| `/login` | Public | Sign in and store JWT auth state |
| `/register` | Public | Create account and store JWT auth state |
| `/teams` | Protected | Create/list teams and open team projects |
| `/projects` | Protected | Select a team and manage projects |
| `/tasks` | Protected | Main task dashboard |
| `/categories` | Protected | Manage categories |
| `*` | Public fallback | Not found page |

## Current feature set

### Authentication

- Login form.
- Register form.
- Auth context with `user`, `token`, `isAuthenticated`, `login`, `register`, and `logout`.
- Local storage persistence using:
  - `taskflow_token`
  - `taskflow_user`
- ProtectedRoute component redirects unauthenticated users to `/login`.
- Logout clears stored auth state.

### Teams UI

- Loads teams for the current user.
- Creates new teams.
- Sorts teams by name in the UI.
- Displays team role, owner email, member count, and id.
- Owner-only delete button.
- Links from teams into project view with `teamId` query parameter.

### Projects UI

- Loads user teams.
- Supports selected team state.
- Reads `teamId` from the URL query string.
- Lists projects for the selected team.
- Creates projects with `teamId`.
- Deletes projects.
- Displays project team context.

### Tasks UI

- Paginated task dashboard.
- Summary cards for total on page, open, done, overdue, and overall count.
- Filters:
  - category
  - project
  - sort field
  - sort direction
  - completed status
  - urgency
  - due date range
  - overdue only
- Create task modal/form.
- Edit task modal/form.
- Toggle completed state.
- Archive task.
- Duplicate task.
- Uses typed task DTOs and response models.

### Categories UI

- Lists categories.
- Creates categories.
- Updates categories.
- Deletes categories.
- Displays API validation errors.

### Shared UI components

The UI has reusable component patterns for:

- Button variants.
- Inputs.
- Modals.
- Category select.
- Task filters.
- Task form.
- Task item/list rendering.
- Pagination.
- Protected route handling.

## API service layer

The frontend does not call `fetch` directly inside every page. Instead, API concerns are centralised into service modules.

```mermaid
flowchart LR
    Pages --> Services
    Services --> HTTP[http-client.ts]
    HTTP --> AuthStorage[auth-storage.ts]
    HTTP --> API[/api/*]
```

### Services

| Service | Responsibility |
| --- | --- |
| `auth-service.ts` | Login and register |
| `team-services.ts` | Team and member API operations |
| `project-services.ts` | Project listing, create, update, delete |
| `task-services.ts` | Task listing, pagination, create, update, archive, duplicate |
| `category-services.ts` | Category listing, create, update, delete |
| `http-client.ts` | API base URL, query strings, JSON body handling, bearer token headers |
| `auth-storage.ts` | Read/write/clear JWT and user data in localStorage |

The HTTP client resolves the API base URL from `VITE_API_BASE`, defaulting to `/api`. In local development, Vite proxies `/api` requests to the Spring Boot backend.

## Type model

```mermaid
classDiagram
    class AuthUser {
      number id
      string name
      string email
      Role role
    }

    class Team {
      number id
      string name
      string description
      number ownerId
      string ownerEmail
      TeamMemberRole currentUserRole
      number memberCount
    }

    class Project {
      number id
      string name
      string description
      number teamId
      string teamName
    }

    class Task {
      number id
      string title
      boolean completed
      boolean archived
      string dueDate
      Urgency urgency
      number recurrenceDays
      boolean overdue
      Category category
      Project project
    }

    class Category {
      number id
      string name
    }

    Team "1" --> "many" Project
    Project "1" --> "many" Task
    Category "1" --> "many" Task
    Task --> Project
    Task --> Category
```

## Project structure

```text
src
├── App.tsx                         # App routes and protected route layout
├── Layout.tsx                      # Header/navigation and auth-aware shell
├── components
│   ├── Button                      # Shared button component
│   ├── CategorySelect              # Category dropdown helper
│   ├── Input                       # Shared input component
│   ├── Modal                       # Reusable modal wrapper
│   ├── Pagination                  # Page navigation and size selector
│   ├── ProtectedRoute              # Auth gate for private routes
│   ├── TaskFilters                 # Task filtering controls
│   ├── TaskForm                    # Create/edit task form
│   ├── TaskItem                    # Task card/list item
│   └── TaskList                    # Task collection renderer
├── config
│   └── setup-tests.js              # Test setup and cleanup
├── context
│   └── AuthContext.tsx             # Auth state and auth actions
├── hooks
│   └── useAuth.ts                  # Auth context hook
├── pages
│   ├── CategoriesPage              # Category CRUD
│   ├── LoginPage                   # Login screen
│   ├── NotFoundPage                # Fallback route
│   ├── ProjectsPage                # Team-aware project UI
│   ├── RegisterPage                # Registration screen
│   ├── TasksPage                   # Main task dashboard
│   └── TeamsPage                   # Team workspace UI
├── services
│   ├── auth-service.ts             # Auth API calls
│   ├── auth-storage.ts             # Token/user localStorage helpers
│   ├── category-services.ts        # Category API calls
│   ├── http-client.ts              # Shared fetch wrapper
│   ├── project-services.ts         # Project API calls
│   ├── task-services.ts            # Task API calls
│   └── team-services.ts            # Team API calls
├── types
│   ├── api.ts                      # API response/error/page types
│   ├── auth.ts                     # Auth DTOs and user types
│   ├── category.ts                 # Category DTOs/types
│   ├── project.ts                  # Project DTOs/types
│   ├── task.ts                     # Task DTOs/query/types
│   └── team.ts                     # Team/member DTOs/types
└── utils
    └── query.ts                    # Query-string utility
```

## Data flow example: creating a team project

```mermaid
sequenceDiagram
    participant User
    participant ProjectsPage
    participant TeamService
    participant ProjectService
    participant API

    User->>ProjectsPage: open /projects?teamId=1
    ProjectsPage->>TeamService: list teams
    TeamService->>API: GET /api/teams
    API-->>TeamService: teams
    ProjectsPage->>ProjectService: listForTeam(1)
    ProjectService->>API: GET /api/teams/1/projects
    API-->>ProjectService: projects
    User->>ProjectsPage: submit project form
    ProjectsPage->>ProjectService: create({ name, description, teamId })
    ProjectService->>API: POST /api/projects
    API-->>ProjectService: created project
    ProjectsPage->>ProjectService: reload selected team projects
```

## Local setup

### Prerequisites

- Node 20+
- npm
- Running TaskFlow API on `http://localhost:8080`

### Install dependencies

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

Vite usually serves the app at:

```text
http://localhost:5173
```

### API proxy

The Vite dev server proxies API calls:

```ts
server: {
  proxy: {
    "/api": {
      target: "http://localhost:8080",
      changeOrigin: true,
      secure: false,
    },
  },
}
```

Optional `.env`:

```env
VITE_API_BASE=/api
```

Avoid setting `VITE_API_BASE=http://localhost:8080/api` during normal Vite development unless backend CORS is configured, because the proxy pattern expects the frontend to call `/api` on the Vite origin.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and build production bundle |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest in watch mode |
| `npm run test:run` | Run Vitest once for CI |
| `npm run test:coverage` | Run coverage report |
| `npm run preview` | Preview production build locally |

## Quality checks

Run before committing:

```bash
npm run lint
npm run test:run
npm run build
```

The repository includes a GitHub Actions workflow that runs:

1. `npm ci`
2. `npm run lint`
3. `npm run test:run`
4. `npm run build`

## Demo login flow

With the API running in the `dev` profile, use one of the seeded users:

```text
admin@taskflow.com / password123
manager@taskflow.com / password123
member1@taskflow.com / password123
member2@taskflow.com / password123
client@taskflow.com / password123
```

Recommended demo path:

```text
1. Start backend on localhost:8080
2. Start UI on localhost:5173
3. Login as admin@taskflow.com / password123
4. Open Teams and create a workspace
5. Open Projects and create a project under that team
6. Open Tasks and create/filter/duplicate/archive tasks
7. Open Categories and manage categories
```

## Recruiter demo script

A strong way to present the UI:

1. **Authentication** — show login/register and JWT-based protected routing.
2. **Teams** — create a team workspace and explain that this is the SaaS boundary.
3. **Projects** — create a project under a team and explain team-scoped data.
4. **Tasks** — show filtering, sorting, urgency, due dates, overdue detection, pagination, duplication, and archiving.
5. **Code structure** — explain the service layer, typed DTOs, AuthContext, and reusable components.
6. **Quality** — show lint/test/build scripts and GitHub Actions.
7. **Roadmap** — explain upcoming attachments, notifications, and Go worker service.

## Current implementation status

Implemented:

- React app shell.
- Login/register screens.
- Auth context and localStorage persistence.
- Protected routing.
- Team screen.
- Team-aware project screen.
- Task dashboard with filtering, pagination, edit/create/archive/duplicate flows.
- Category CRUD screen.
- Typed API services.
- Tailwind styling.
- Tests setup and selected component tests.
- CI workflow.

In active development:

- Adding Teams link into the primary nav if not already visible in the current branch.
- Making Tasks fully team-aware in the UI.
- Improving expired-token handling by clearing auth and redirecting to login on `401/403`.
- Adding team member management UI.
- Adding activity log UI.
- Adding notifications UI.
- Adding attachment upload UI.

## Roadmap

### Frontend

- Global active team selector.
- Team member management screen.
- Task detail page with comments and activity.
- Activity log screen.
- Notifications bell and unread count.
- Attachment upload/download UI.
- Better auth error handling and automatic logout on expired token.
- Optimistic updates for fast task interactions.
- More component tests for teams, projects, tasks, and auth.

### Full-stack roadmap

```mermaid
flowchart TD
    CURRENT[Current UI: Auth, Teams, Projects, Tasks, Categories] --> TASKS[Team-aware task workflows]
    TASKS --> COMMENTS[Task comments screen]
    COMMENTS --> ACTIVITY[Activity log UI]
    ACTIVITY --> NOTIFICATIONS[Notification centre]
    NOTIFICATIONS --> ATTACHMENTS[Task attachments]
    ATTACHMENTS --> DOCKER[Docker Compose full-stack demo]
    DOCKER --> AWS[AWS deployment]
```

## Portfolio positioning

TaskFlow UI is intended to be presented as a modern SaaS frontend rather than a tutorial app. It demonstrates the ability to take an evolving backend domain and build a typed, maintainable, user-facing React application around it.

The strongest portfolio message:

> TaskFlow is a full-stack team task management platform built with React, TypeScript, Spring Boot, MySQL, JWT security, and a planned Go notification service. It demonstrates practical SaaS architecture, authenticated workflows, multi-entity domain modelling, and production-style frontend/backend separation.
