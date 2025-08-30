# Overview

This is a modern full-stack quiz application built with React, Express.js, and TypeScript. The application allows students to take timed multiple-choice quizzes and provides an examiner interface to view and analyze submissions. It features a clean, responsive UI built with shadcn/ui components and Tailwind CSS, with real-time quiz functionality including timers and progress tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API
- **Data Storage**: In-memory storage with interface for future database integration
- **API Design**: RESTful endpoints for quiz submission and retrieval
- **Validation**: Zod schema validation for request/response data
- **Development**: Hot module replacement and error handling with Vite integration

## Database Schema
The application uses Drizzle ORM with PostgreSQL schema definitions for:
- **Quiz Submissions Table**: Stores student name, answers (JSON), score, total questions, time taken, and submission timestamp
- **Type Safety**: Drizzle-zod integration for automatic schema validation
- **Future-Ready**: Schema prepared for PostgreSQL migration from current in-memory storage

## Component Architecture
- **Quiz Interface**: Timed quiz with question navigation, answer selection, and submission review
- **Results Dashboard**: Examiner interface with filtering, searching, and detailed submission viewing
- **Reusable Components**: Question cards, timers, and UI primitives for consistent user experience
- **Form Handling**: React Hook Form integration with Zod validation

## Development Workflow
- **Type Checking**: Comprehensive TypeScript configuration with strict mode
- **Code Quality**: ESLint and Prettier configuration (implied by structure)
- **Hot Reload**: Vite development server with React Fast Refresh
- **Build Process**: Separate client and server build processes with ESBuild for server bundling

# External Dependencies

## UI and Styling
- **@radix-ui/**: Complete set of accessible UI primitives for components
- **tailwindcss**: Utility-first CSS framework with custom design system
- **class-variance-authority**: Type-safe variant handling for component styling
- **lucide-react**: Consistent icon library

## Data Management
- **@tanstack/react-query**: Server state management with caching and synchronization
- **drizzle-orm**: Type-safe ORM with PostgreSQL support
- **drizzle-zod**: Schema validation integration
- **zod**: Runtime type validation and parsing

## Database and Storage
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **connect-pg-simple**: PostgreSQL session store (prepared for future session management)

## Development Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production server builds
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

## Form and Interaction
- **react-hook-form**: Performant form handling with minimal re-renders
- **@hookform/resolvers**: Validation resolver integration
- **wouter**: Lightweight routing library
- **embla-carousel-react**: Carousel component functionality

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation
- **cmdk**: Command palette component functionality