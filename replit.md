# Banking Application - BankBR

## Overview

This is a full-stack Brazilian banking application prototype built with React, Express.js, and PostgreSQL. The application demonstrates a payment system where funds can be deposited into recipient accounts but withdrawal access can be restricted and controlled administratively. It supports Brazilian banking standards including PIX, TED, and DOC payment methods with proper validation for CPF, bank accounts, and other Brazilian-specific requirements.

**Key Feature**: The system allows sending payments that appear in recipient accounts but blocks withdrawal until manually released by administrators - perfect for controlled payment scenarios.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **UI Components**: Radix UI with shadcn/ui design system
- **Styling**: Tailwind CSS with custom Brazilian banking color scheme
- **State Management**: React Query (@tanstack/react-query) for server state
- **Form Management**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (via Neon serverless)
- **Session Management**: Express session with PostgreSQL store
- **Development**: Hot reloading with Vite middleware integration

### Project Structure
```
├── client/           # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utility functions
├── server/           # Express backend
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Database operations
│   └── db.ts         # Database connection
├── shared/           # Shared TypeScript types and schemas
└── migrations/       # Database migration files
```

## Key Components

### Database Schema
- **Users**: Authentication and profile management
- **Bank Accounts**: Multiple account support per user
- **Transactions**: Payment processing with Brazilian standards
- **Notifications**: User notification system
- **Fund Restrictions**: Administrative controls for suspicious transactions

### Payment Methods
- **PIX**: Instant payment system with key validation (CPF, email, phone, random)
- **TED**: Bank transfer with agency/account validation
- **DOC**: Document-based transfer

### Brazilian Banking Features
- CPF validation and formatting
- Bank account validation (agency/account format)
- PIX key validation for different types
- Currency formatting in Brazilian Real (BRL)
- Support for major Brazilian banks

### Authentication System
- Currently uses mock authentication for development
- Designed for integration with proper authentication middleware
- Session-based authentication with PostgreSQL storage

## Data Flow

1. **Client Request**: React components use React Query to fetch data
2. **API Layer**: Express routes handle HTTP requests and validation
3. **Storage Layer**: Storage interface abstracts database operations
4. **Database**: Drizzle ORM manages PostgreSQL interactions
5. **Response**: JSON responses with proper error handling

### Transaction Processing Flow
1. User submits payment form with validation
2. Backend validates Brazilian banking requirements
3. Transaction created with appropriate status
4. Administrative review for suspicious transactions
5. Notification system updates user of status changes

## External Dependencies

### Frontend Dependencies
- Radix UI primitives for accessible components
- React Hook Form for form management
- Zod for schema validation
- date-fns for date handling
- Lucide React for icons

### Backend Dependencies
- Drizzle ORM for database operations
- @neondatabase/serverless for PostgreSQL connection
- Express middleware for request handling
- WebSocket support for real-time features

### Development Dependencies
- Vite for build tooling and development server
- TypeScript for type safety
- ESBuild for production bundling
- Tailwind CSS for styling

## Deployment Strategy

### Development
- Vite dev server with hot reloading
- Express server with middleware integration
- Database migrations managed by Drizzle Kit
- Environment-based configuration

### Production Build
- Vite builds optimized React bundle
- ESBuild bundles Express server
- Static assets served from Express
- Database connection via environment variables

### Database Management
- Drizzle Kit handles schema migrations
- PostgreSQL connection via environment variable
- Shared schema definitions between frontend and backend
- Type-safe database operations

### Environment Configuration
- `NODE_ENV` determines development/production behavior
- `DATABASE_URL` for PostgreSQL connection
- Vite configuration handles asset paths and aliases
- TypeScript paths for clean imports

The application follows a monorepo structure with clear separation between client and server code, shared type definitions, and comprehensive Brazilian banking compliance features.