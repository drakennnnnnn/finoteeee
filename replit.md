# Finote - Personal Finance Tracking Application

## Overview

Finote is a comprehensive personal finance tracking application designed to help users manage expenses, track subscriptions, monitor financial goals, and receive AI-powered financial insights. The application combines transaction management, budget tracking, subscription monitoring, and intelligent alerts to provide a complete financial wellness platform.

**Tagline:** Keep track, stay productive

**Core Purpose:** Enable users to maintain financial awareness through automated tracking, smart categorization, AI-powered insights, and proactive alerts about spending patterns and upcoming payments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React 18 with TypeScript
- **Build Tool:** Vite for fast development and optimized production builds
- **Routing:** Wouter for lightweight client-side routing
- **State Management:** TanStack Query (React Query) for server state management
- **Form Handling:** React Hook Form with Zod validation via @hookform/resolvers
- **Design System:** Material Design 3 principles with shadcn/ui component library (New York variant)
- **Styling:** Tailwind CSS with custom design tokens and CSS variables for theming
- **Theme Support:** Light/dark mode implementation with localStorage persistence

**Component Architecture:**
- Radix UI primitives for accessible, unstyled components
- Custom shadcn/ui components built on Radix primitives
- Reusable dialog components for transactions, subscriptions, and goals
- Protected route wrapper for authentication checks
- Sidebar navigation with active state management

**Design Principles:**
- Data clarity over decoration
- Consistent patterns for financial trust
- Inter font family for all typography
- Tabular numerals for currency display
- 12-column responsive grid system
- Spacing using Tailwind units: 2, 4, 6, 8, 12, 16

### Backend Architecture

**Server Framework:** Express.js with TypeScript
- **HTTP Server:** Node.js http module wrapping Express
- **Middleware:** JSON body parsing, URL encoding, raw body buffering for webhooks
- **Logging:** Custom request/response logging with timestamps and duration tracking
- **Build Process:** esbuild for server bundling with selective dependency bundling

**API Design:**
- RESTful endpoints under `/api` prefix
- All routes protected with authentication middleware
- CRUD operations for transactions, subscriptions, budgets, goals, trackers
- Specialized endpoints for AI chat, financial scoring, and budget suggestions

**Data Layer:**
- Storage abstraction interface for all database operations
- Drizzle ORM for type-safe database queries
- Schema-first design with Zod validation using drizzle-zod
- Centralized db.ts connection management

### Authentication & Authorization

**Client-Side Authentication:** Firebase Authentication
- Email/password authentication
- Google OAuth via GoogleAuthProvider
- Client-side token management
- Redirect-based OAuth flow for mobile compatibility

**Server-Side Validation:**
- JWT token validation via Authorization Bearer headers
- Custom middleware (requireAuth) extracts and validates Firebase tokens
- Development mode: Demo user fallback for testing without credentials
- User mapping: Firebase UID to internal database user ID

**Security Approach:**
- No Firebase Admin SDK in development (client-side token only)
- All API routes require authentication
- User-scoped data queries with userId filtering
- Token decoded on server but not cryptographically verified in dev mode

### Database Schema

**ORM:** Drizzle ORM with PostgreSQL dialect
- **Database Provider:** Neon serverless PostgreSQL via @neondatabase/serverless
- **WebSocket Support:** ws library for Neon's WebSocket connection protocol
- **Migrations:** Drizzle Kit with schema in shared/schema.ts

**Core Tables:**
1. **users** - Firebase UID mapping, email, display name, profile photo
2. **transactions** - Expenses and income with categories, amounts, dates, payment modes, recurring flags
3. **subscriptions** - Recurring payments with billing cycles, next payment dates, active status
4. **alerts** - Smart notifications for overspending, low balance, payment reminders (type, severity, read status)
5. **budgets** - Category-based spending limits with time periods
6. **chatMessages** - AI assistant conversation history (role: user/assistant)
7. **priceTrackers** - Product price monitoring with target prices
8. **regretTrackers** - Purchase regret logging for behavioral insights
9. **financialGoals** - Savings goals with targets and progress tracking
10. **financialScore** - Calculated metrics for wealth DNA, savings rate, budget adherence
11. **budgetSuggestions** - AI-generated budget recommendations based on spending patterns

**Data Types:**
- UUIDs for primary keys (gen_random_uuid())
- Decimal(10,2) for currency amounts
- Timestamps with timezone support
- Cascade deletion for user-related data

### AI Integration

**Provider:** OpenAI GPT-5 (latest model as of August 2025)
- **Use Cases:** 
  - Financial chat assistant with personalized advice
  - Smart alert generation based on spending patterns
  - Budget suggestion reasoning
  
**Implementation:**
- System prompts include user's financial context (balance, expenses, income, subscriptions)
- Max completion tokens: 500 for chat, 100 for alerts
- Error handling with user-friendly fallback messages
- Contextual responses using specific numbers from user data

**Chat Features:**
- Persistent conversation history stored in database
- Suggested questions for common queries
- Real-time financial data integration
- Encouraging and realistic financial guidance

### Key Features

1. **Transaction Management**
   - Add/edit/delete expenses and income
   - Categories: Food, Travel, Shopping, Bills, Subscriptions, Groceries, Health, Others (expenses); Salary, Freelance, Investment, Gift, Rental (income)
   - Payment modes: Cash, Card, UPI, Bank Transfer
   - Recurring transaction support
   - Date-based and category-based filtering
   - CSV export functionality

2. **Subscription Tracking**
   - Billing cycle management (monthly, yearly, weekly)
   - Next payment date tracking
   - Active/inactive status toggling
   - Category-based organization

3. **Smart Alerts**
   - Overspending detection (expenses > income)
   - Low balance warnings
   - Upcoming subscription payments (within 3 days)
   - Severity levels: info, warning, critical
   - Mark as read functionality

4. **AI Financial Assistant**
   - Natural language queries about finances
   - Suggested questions for common insights
   - Real-time conversation with financial context
   - Scroll-to-bottom auto-update

5. **Analytics & Scoring**
   - Wealth DNA score calculation
   - Savings rate tracking
   - Spending consistency metrics
   - Budget adherence percentage
   - Subscription health monitoring

6. **Price & Regret Tracking**
   - Product price monitoring with target alerts
   - Purchase regret logging
   - Category-based organization
   - Behavioral insights for smarter spending

7. **Financial Goals**
   - Target amount and deadline setting
   - Progress tracking with current amounts
   - Visual progress indicators

8. **Dashboard Visualizations**
   - Total balance, expenses, income cards
   - Category breakdown charts (Recharts: Bar, Line, Pie)
   - Recent transactions list
   - Time period tabs (Today, Week, Month)

## External Dependencies

### Third-Party Services

1. **Firebase Authentication**
   - Client-side authentication service
   - Configuration via environment variables (VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID)
   - No server-side Admin SDK in development mode

2. **OpenAI API**
   - GPT-5 model access
   - Configuration via OPENAI_API_KEY environment variable
   - Used for chat completions and financial insights

3. **Neon PostgreSQL**
   - Serverless PostgreSQL database
   - WebSocket-based connections
   - Configuration via DATABASE_URL environment variable

### Key NPM Packages

**UI & Styling:**
- @radix-ui/* - Accessible component primitives (20+ components)
- tailwindcss - Utility-first CSS framework
- class-variance-authority - Component variant management
- lucide-react - Icon library
- recharts - Chart visualization library

**Data & Forms:**
- @tanstack/react-query - Server state management
- react-hook-form - Form state and validation
- zod - Schema validation
- drizzle-orm - TypeScript ORM
- drizzle-zod - Zod schema generation from Drizzle

**Backend:**
- express - Web server framework
- @neondatabase/serverless - Neon PostgreSQL client
- ws - WebSocket library for Neon
- openai - OpenAI API client

**Development:**
- typescript - Type safety
- vite - Build tool and dev server
- tsx - TypeScript execution
- esbuild - Production bundler

### Build & Deployment

- Development: `tsx server/index.ts` with Vite middleware
- Production: Separate client (Vite) and server (esbuild) builds
- Static assets served from dist/public
- Environment-specific configurations via NODE_ENV