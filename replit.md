# MedRespond

## Overview

MedRespond is a professional pre-hospital emergency response application designed for Emergency Medical Technicians and Support staff (EMTS) in Malaysia. It currently serves as an educational and training platform, offering patient assessment simulations, clinical calculators, and automated ATMIST (Age, Trauma, Mechanism, Illness, Signs/Symptoms, Treatment) report generation. This full-stack web application, built with React and Express, focuses on improving emergency patient documentation and handover processes, with future aspirations to support real pre-hospital care providers. Key capabilities include comprehensive patient assessment, rapid emergency mode for critical situations, and robust mobile optimization for field use.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Styling**: Tailwind CSS with shadcn/ui for consistent and accessible components.
- **State Management**: TanStack Query for server state management and caching.
- **Routing**: Wouter for lightweight client-side routing.
- **Forms**: React Hook Form with Zod validation.
- **Build Tool**: Vite for fast development and optimized builds.
- **UI/UX**: Features a two-step hospital destination selection, comprehensive safe area support for notched devices, smooth mobile scrolling, and an Emergency Mode with quick action templates and streamlined assessment forms. Photo documentation capabilities include categorization and a mobile-optimized capture interface. PWA installation is enhanced with a prominent button and detailed instructions for iOS/Android. The application clears all data upon browser/website closure for privacy.

### Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development.
- **Database ORM**: Drizzle ORM for type-safe database operations.
- **Storage Strategy**: In-memory storage with an interface for future database integration.
- **API Design**: RESTful endpoints for patients, assessments, and calculator results.

### Database Schema Design
- **Patients Table**: Stores core patient demographics (name, IC number, age, gender).
- **Assessments Table**: Contains comprehensive emergency assessment data including vital signs, emergency parameters, and management actions.
- **Calculator Results Table**: Stores clinical calculation outcomes linked to assessments.
- **Relationships**: Foreign key relationships between patients and assessments for data integrity.

### Component Architecture
- **Patient Assessment**: Form-based evaluation with real-time validation.
- **Clinical Calculators**: Specialized medical calculation tools (e.g., GCS).
- **ATMIST Report Generator**: Automated handover report creation.
- **Shared UI Components**: Reusable components based on Radix UI primitives.

### Mobile App Development
- **Framework**: Capacitor for cross-platform Android/iOS development, maintaining over 90% code reuse from the React web app.
- **Capabilities**: Native Android APK/AAB generation, offline functionality, camera integration for documentation, GPS tracking, and secure local data storage.

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL for production.
- **Drizzle Kit**: Database migration and schema management.

### UI and Design
- **Radix UI**: Headless UI primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide React**: Icon library.
- **Google Fonts**: External font loading (Roboto, Material Icons).

### Development and Deployment
- **Replit Integration**: Development environment.
- **Vite Plugins**: Build tooling.
- **PostCSS**: CSS processing.

### Form and Validation
- **React Hook Form**: Form library.
- **Zod**: Schema validation.
- **Hookform Resolvers**: Integration with Zod.

### State Management and Data Fetching
- **TanStack Query**: Server state management and caching.
- **Date-fns**: Date manipulation utilities.

### Authentication and Session Management
- **Connect PG Simple**: PostgreSQL session store for Express (configured).

### Mobile App Specific
- **Capacitor Core**: Cross-platform native runtime.
- **Capacitor Android**: Native Android platform.
- **Capacitor Camera**: Native camera access.
- **Capacitor Geolocation**: GPS services.
- **Capacitor Device**: Device information.
- **Capacitor Network**: Network status monitoring.
- **Capacitor Preferences**: Secure local storage.