# Overview

This is a multi-agent AI project management dashboard called "DockDirect" that provides a unified interface for coordinating multiple AI coding agents (Gemini, Codex, and Claude). The system acts as an intelligent project manager that can automatically execute tasks, manage code reviews, and handle deployments while providing human oversight through an intuitive dashboard interface.

The application implements an automated workflow where AI agents collaborate on coding tasks, with built-in quality gates and auto-merge capabilities for safe changes. Users interact with a single PM-like interface that coordinates the agents behind the scenes, only requiring human intervention for significant changes or when quality thresholds aren't met.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS variables for theming (supports dark/light modes)
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Layout**: Resizable panel-based dashboard with three main sections:
  - Left: Task sidebar with search and filtering
  - Center: Task detail view with before/after visuals
  - Right: PM chat interface and agent control panels

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple
- **API Design**: RESTful endpoints following `/api/*` convention
- **Error Handling**: Centralized error middleware with structured logging

## Multi-Agent System Design
- **Agent Types**: Three specialized AI agents with distinct roles:
  - **Gemini**: Context analysis and planning
  - **Codex**: Code generation and implementation  
  - **Claude**: Code review and quality assurance
- **Quality Gating**: Configurable execution quality scoring system with thresholds:
  - Auto-merge threshold (default: 85%)
  - Human review threshold (default: 70%)
- **Auto-merge Rules**: Configurable policies for safe vs. risky changes
  - Safe: UI tweaks, small components, unit tests (auto-merge if quality ≥85%)
  - Risky: Database schemas, auth changes, root files (require approval)

## Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle with schema-first approach in `shared/schema.ts`
- **Migrations**: Drizzle Kit for database schema management
- **Connection Pooling**: Neon serverless with WebSocket constructor for real-time capabilities
- **Data Models**:
  - Tasks with agent assignments, quality metrics, and visual comparisons
  - Chat messages for PM interface communication
  - Agent status tracking with real-time activity monitoring
  - Quality metrics with weighted scoring system

## External Dependencies

### AI/ML Services
- **Anthropic Claude SDK**: `@anthropic-ai/sdk` for Claude agent integration
- **Google Generative AI**: `@google/genai` for Gemini agent capabilities
- **GitHub Integration**: `@octokit/rest` for repository operations and PR management

### Database & Infrastructure
- **Neon Database**: `@neondatabase/serverless` for PostgreSQL hosting
- **Session Storage**: `connect-pg-simple` for PostgreSQL-based session management

### Development & Build Tools
- **TypeScript**: Full-stack type safety with shared schemas
- **Vite**: Frontend build tool with React plugin and development server
- **ESBuild**: Production bundling for server-side code
- **Drizzle Kit**: Database schema management and migrations

### UI & Styling Framework
- **Radix UI**: Comprehensive component library for accessibility
- **Tailwind CSS**: Utility-first styling with custom design system
- **Lucide React**: Icon library for consistent iconography
- **Next Themes**: Theme management for dark/light mode support

The system is designed as a development environment tool where human developers can delegate coding tasks to AI agents while maintaining oversight through quality gates and approval workflows. The architecture supports real-time collaboration, automated testing integration, and configurable deployment policies.