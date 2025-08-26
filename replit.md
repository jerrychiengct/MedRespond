# Malaysian EMTS Assist Tool

## Overview

The Malaysian EMTS Assist Tool is a pre-hospital emergency response application designed for Emergency Medical Technicians and Support staff (EMTS) in Malaysia. The system provides comprehensive patient assessment tools, clinical calculators, and automated ATMIST (Age, Trauma, Mechanism, Illness, Signs/Symptoms, Treatment) report generation for emergency medical services. Built as a full-stack web application with React frontend and Express backend, it streamlines emergency patient documentation and handover processes.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 2025)

**Integration of ATMIST into Patient Assessment (August 26, 2025)**
- Renamed "Patient Assessment" tab to "Assessment and Report"
- Integrated ATMIST report generation directly into the assessment component
- Removed separate ATMIST tab to streamline workflow
- Added real-time ATMIST preview that updates as form is completed
- Tab structure now: Assessment and Report → Clinical Calculators → Pre-Hospital Care Notes

**Ethnic Demographics Update (August 26, 2025)**
- Updated ethnic field options to reflect Malaysian demographics
- Replaced "Indigenous" with "Bumiputera Sarawak" and "Bumiputera Sabah"
- Ethnic options now: Malay, Chinese, Indian, Bumiputera Sarawak, Bumiputera Sabah, Other

**Pre-Hospital Care Notes Simplified (August 26, 2025)**
- Replaced complex care notes form with "Under Construction" message
- Tab intended for paramedic reference notes based on Malaysia's Pre-Hospital Life Support Local Protocol
- Will contain: Malaysia PHLS protocols, clinical decision trees, emergency procedure guidelines

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for robust form handling and data validation
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Storage Strategy**: In-memory storage implementation with interface-based design allowing future database integration
- **API Design**: RESTful endpoints for patients, assessments, and calculator results with proper error handling
- **Development Integration**: Custom Vite development server integration for seamless full-stack development

### Database Schema Design
- **Patients Table**: Core patient demographics (name, IC number, age, gender) with UUID primary keys
- **Assessments Table**: Comprehensive emergency assessment data including vital signs, emergency parameters, management actions, and triage information
- **Calculator Results Table**: Storage for clinical calculation outcomes linked to specific assessments
- **Relationships**: Foreign key relationships between patients and assessments for data integrity

### Component Architecture
- **Patient Assessment**: Comprehensive form-based patient evaluation with real-time validation
- **Clinical Calculators**: Specialized medical calculation tools (GCS, pregnancy age, body weight calculations)
- **ATMIST Report Generator**: Automated handover report creation following standard emergency medical protocols
- **Shared UI Components**: Reusable component library based on Radix UI primitives

### Development Tooling
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas
- **Code Quality**: ESLint and Prettier configuration for consistent code style
- **Development Experience**: Hot module replacement, error overlays, and development-specific tooling
- **Build Process**: Separate client and server build processes with optimized production outputs

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Drizzle Kit**: Database migration and schema management tooling

### UI and Design
- **Radix UI**: Headless UI primitives for accessible component foundation
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: External font loading for typography (Roboto, Material Icons)

### Development and Deployment
- **Replit Integration**: Development environment integration with custom plugins and banner
- **Vite Plugins**: Build tooling and development enhancement plugins
- **PostCSS**: CSS processing pipeline for Tailwind integration

### Form and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Schema validation library for runtime type checking
- **Hookform Resolvers**: Integration layer between React Hook Form and Zod

### State Management and Data Fetching
- **TanStack Query**: Server state management, caching, and synchronization
- **Date-fns**: Date manipulation utilities for medical calculations

### Authentication and Session Management
- **Connect PG Simple**: PostgreSQL session store for Express sessions (configured but not actively used in current implementation)

The application follows a modular architecture pattern with clear separation between presentation, business logic, and data persistence layers, enabling maintainable and scalable emergency medical documentation workflows.