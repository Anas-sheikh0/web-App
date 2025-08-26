# Overview

This is a modern salon booking application built with a React frontend and Node.js/Express backend. The app allows customers to browse salon services and book appointments through an intuitive web interface. It features a clean, professional design with service cards, appointment booking forms, and a responsive layout optimized for both desktop and mobile devices.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Single-page application using React 18+ with TypeScript for type safety
- **Vite Build Tool**: Fast development server and optimized production builds
- **UI Framework**: shadcn/ui component library built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens for consistent theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Express.js Server**: RESTful API server with TypeScript support
- **In-Memory Storage**: Currently using a memory-based storage implementation for services and appointments
- **Database Schema**: Drizzle ORM with PostgreSQL dialect for future database integration
- **API Design**: RESTful endpoints for services and appointments with proper HTTP status codes
- **Development Tools**: Hot reload with Vite integration for full-stack development

## Data Layer
- **Schema Definition**: Centralized schema definitions in `/shared` using Drizzle ORM and Zod
- **Type Safety**: End-to-end TypeScript types shared between frontend and backend
- **Validation**: Zod schemas for runtime validation of API requests and responses
- **Storage Interface**: Abstract storage interface allowing easy migration from memory to database

## Key Design Patterns
- **Monorepo Structure**: Client and server code in same repository with shared types
- **Component Composition**: Reusable UI components following atomic design principles
- **Service Layer Pattern**: Clean separation between API routes and business logic
- **Configuration Management**: Environment-based configuration for different deployment stages

## Development Experience
- **Hot Reload**: Full-stack hot reload during development
- **Type Checking**: Comprehensive TypeScript configuration across all packages
- **Code Quality**: ESLint and Prettier integration for consistent code style
- **Build Process**: Optimized production builds with proper asset bundling

# External Dependencies

## Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe database ORM and query builder
- **@neondatabase/serverless**: PostgreSQL database driver for serverless environments
- **wouter**: Lightweight routing for React applications
- **react-hook-form**: Performant form handling with minimal re-renders

## UI and Styling
- **@radix-ui/react-\***: Accessible UI primitives (dialogs, forms, navigation, etc.)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variant management
- **lucide-react**: Modern icon library

## Development and Build Tools
- **vite**: Next-generation frontend build tool
- **typescript**: Static type checking
- **drizzle-kit**: Database migration and introspection tools
- **esbuild**: Fast JavaScript bundler for server-side builds

## Database and Validation
- **zod**: Schema validation for TypeScript
- **drizzle-zod**: Integration between Drizzle ORM and Zod schemas
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

## Utility Libraries
- **date-fns**: Modern date utility library
- **clsx**: Conditional CSS class composition
- **nanoid**: URL-safe unique ID generator

## Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling integration