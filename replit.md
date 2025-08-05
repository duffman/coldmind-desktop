# Overview

This is a modern full-stack web application that implements a Chrome-style tabbed interface system. The project now features a standalone `TabBar` component extracted from the original AI chat implementation, providing a reusable Chrome-style tab interface without AI dependencies. The frontend uses React with modern UI components, while the backend is built with Express.js.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript in a single-page application (SPA) architecture
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark mode)
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth animations and transitions in the tab interface

## Component Architecture
**Modular Component System**: Components are properly separated for reusability

- **ChatInterface Component**: Main orchestrator that combines TabBar and Chat components
  - Manages AI chat sessions and state coordination
  - Handles tab management and message routing
  - Integrates Google Gemini AI for real conversations

- **TabBar Component**: Standalone Chrome-style tab interface 
  - Drag-and-drop reordering, tab closing, add tab functionality
  - No AI dependencies - purely UI-focused
  - Fully customizable through props and CSS classes

- **Chat Component**: Complete chat interface with input fields
  - Auto-growing textarea with character limits
  - Chat bubble rendering with animated gradients  
  - Message input controls (send, emoji, file, voice)
  - Real-time typing indicators

- **ChatBubble Component**: Individual animated chat message bubbles
  - Multiple gradient variants (blue, green, pink, yellow, red, rainbow, white)
  - Hover animations and 3D shadow effects
  - Interactive dropdown menus (copy, branch, report)
  - Code formatting support

- **AutoGrowTextarea Component**: Smart expanding text input
  - Automatic height adjustment based on content
  - Character limit enforcement
  - Keyboard shortcut support (Enter to send, Shift+Enter for new line)

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Development Setup**: Custom Vite middleware integration for seamless full-stack development
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Request Logging**: Custom middleware for API request/response logging and performance monitoring
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage class)

## Database Schema
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema Design**: Two main entities:
  - `users` table: Basic user authentication with username/password
  - `chatSessions` table: Persistent chat history storage with JSON conversation data
- **Migration System**: Drizzle Kit for database schema management and versioning

## AI Integration Architecture
- **AI Provider**: Google Gemini AI (specifically gemini-2.5-flash model)
- **Chat Management**: Each tab maintains its own AI chat session with persistent conversation history
- **Message Flow**: Real-time message exchange with loading states and error handling
- **Persona System**: Different AI personalities per tab with customizable behavior

## Authentication & Session Management
- **Strategy**: Cookie-based session management with PostgreSQL session store
- **Security**: Environment-based configuration for database connections and API keys
- **User Management**: Basic user registration and authentication flow

# External Dependencies

## AI Services
- **Google Gemini AI**: Primary AI conversation service using @google/genai SDK
- **API Configuration**: Requires GEMINI_API_KEY environment variable for authentication

## Database Services
- **Neon Database**: Serverless PostgreSQL database using @neondatabase/serverless driver
- **Connection**: Configured via DATABASE_URL environment variable
- **Session Storage**: PostgreSQL-backed session persistence using connect-pg-simple

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for creating component variants with TypeScript support

## Development Tools
- **Replit Integration**: Custom Vite plugins for Replit-specific development features
- **Hot Module Replacement**: Vite HMR integration with Express for seamless development
- **TypeScript**: Full-stack type safety with shared types between client and server

## Styling & Animation
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Framer Motion**: Animation library for tab transitions and UI interactions
- **PostCSS**: CSS processing with Tailwind and Autoprefixer plugins