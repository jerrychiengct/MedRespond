# MedRespond

## Overview

MedRespond is a professional pre-hospital emergency response application designed for Emergency Medical Technicians and Support staff (EMTS) in Malaysia. Currently built for educational and training purposes, this tool provides comprehensive patient assessment simulations, clinical calculators, and automated ATMIST (Age, Trauma, Mechanism, Illness, Signs/Symptoms, Treatment) report generation. Built as a full-stack web application with React frontend and Express backend, it serves as a learning platform for emergency patient documentation and handover processes, with hopes of one day serving real pre-hospital care providers.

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

**Android App Development Setup (August 26, 2025)**
- Integrated Capacitor for Android app development
- Added native Android project structure in `/android` folder
- Configured camera, GPS, and offline storage permissions for medical use
- Ready for Android APK/AAB generation and Google Play Store deployment
- Maintains 90%+ code reuse from existing React web application

**Emergency Mode Implementation (August 27, 2025)**
- Added Emergency Mode as primary tab for critical situations
- Implemented quick action templates for common Malaysian emergencies
- Created streamlined assessment form with AVPU consciousness scale
- Added ABC (Airway, Breathing, Circulation) intervention tracking
- Integrated Malaysian emergency contact numbers using current NG999 system
- Optimized for rapid field use during emergency response scenarios

**Production-Ready Mobile Optimization (September 2, 2025)**
- Fixed critical mobile scrolling header gap issue for production stability
- Converted sticky positioning to fixed header system eliminating visual gaps
- Enhanced tab naming: "Full Assessment" renamed to "Assessment & Report" for clarity
- Implemented comprehensive safe area support for notched devices
- Added smooth mobile scrolling optimizations with proper touch handling
- Resolved TypeScript form field null handling for production deployment
- Added Telegram feedback group integration for user community engagement
- Implemented comprehensive medical disclaimers clarifying MOH non-endorsement
- Application now fully ready for beta testing launch with stable mobile UI

**Two-Step Destination Selection Implementation (September 3, 2025)**
- Implemented intuitive two-step hospital destination selection system
- Step 1: Users select Malaysian state from dropdown (16 states + territories)
- Step 2: Hospital dropdown becomes enabled, showing only hospitals in selected state
- Applied consistently across both Emergency Mode and Assessment & Report forms
- Fixed initialization order error that was preventing state dropdown from functioning
- Reduced cognitive load by filtering 149+ hospitals into manageable state-based groups
- Enhanced user experience with clear step-by-step selection process and hospital count indicators

**Project File Cleanup (September 3, 2025)**
- Removed unnecessary attached assets reducing project size by ~18MB (from ~20MB to ~2MB)
- Deleted duplicate photos, design mockups, and temporary screenshot files
- Cleaned up development artifacts including dist/ directory
- Retained essential assets: ATMIST flowchart, QR codes, app icon, and medical reference images
- Streamlined project structure for better maintainability and deployment efficiency
- Final attached_assets contains only 8 essential files vs. original 19+ files

**Photo Documentation and Mobile UI Fixes (September 3, 2025)**
- Implemented comprehensive photo documentation capability using Capacitor camera integration
- Added photo categorization system: Injury, Medical Condition, Scene, Treatment
- Created mobile-optimized photo capture interface with description fields and preview functionality
- Integrated photo documentation into Emergency Mode with purple-themed card design
- Fixed critical Share Report button layout issue on mobile devices - buttons now stack vertically on small screens
- Enhanced button responsiveness with flex-1 sizing and improved touch targets (min-height 44px)
- Photo data integrated with emergency reports and database schema updated for persistent storage

**PWA Installation Enhancement (September 3, 2025)**
- Added prominent PWA install button in main header for immediate access
- Created comprehensive iOS installation instructions dialog with step-by-step guide
- Enhanced Android installation with native browser prompt integration
- Button automatically detects device capability and shows appropriate install method
- iOS users get detailed instructions for Safari "Add to Home Screen" process
- Includes visual indicators and benefits explanation for app installation
- Install button hides automatically once app is installed to avoid redundancy
- Improved PWA discoverability and conversion rate with persistent header placement

**Privacy and Performance Optimization (September 3, 2025)**
- Implemented automatic privacy cleanup system that clears all data when browser/website is closed
- Added comprehensive data clearing: localStorage, sessionStorage, IndexedDB, service worker caches, and cookies
- Created performance optimization hooks for super responsiveness across all device specifications
- Implemented device capability detection to disable animations on low-end devices
- Added touch optimization, GPU acceleration, and memory-efficient transitions
- Enhanced CSS with performance optimizations for reduced repaints and improved rendering
- Created privacy-focused service worker with automatic cache cleanup
- Optimized scrolling, button interactions, and form elements for maximum responsiveness
- Added reduced motion support for accessibility and performance on slower devices

**NG999 System Update (August 30, 2025)**
- Updated emergency contact numbers to reflect Malaysia's current NG999 unified system
- All emergency services (Police, Fire & Rescue, Medical) now use single 999 number
- Removed outdated separate 991 Fire & Rescue number
- Maintained 15454 (MERS 999) and 112 (Mobile Emergency) as secondary contacts
- Enhanced UI to prominently display 999 as primary emergency number

**Comprehensive Hospital Destination System (August 31, 2025)**
- Implemented comprehensive Malaysian government hospital dropdown for destination selection
- Replaced text input fields with searchable dropdown containing 149+ government hospitals
- Hospitals organized by all 13 states plus Federal Territories (KL, Putrajaya, Labuan)
- Includes major state hospitals, specialist hospitals, district hospitals, and university hospitals
- Applied to both Emergency Mode and Full Assessment forms for consistency
- Each hospital entry shows full name and state for easy identification
- Based on official Ministry of Health hospital registry and current healthcare infrastructure
- Enhanced user experience with searchable dropdown supporting 200+ hospital facilities nationwide

**Progressive Web App (PWA) Implementation (August 31, 2025)**
- Transformed application into full PWA with offline-first architecture
- Implemented service worker with intelligent caching strategies for static assets and API responses
- Added IndexedDB-based offline storage for patient assessments and emergency data
- Integrated background sync to automatically upload offline data when connection restores
- Added comprehensive mobile optimizations including touch-friendly UI elements
- Implemented safe area support for devices with notches (iPhone X+)
- Added PWA manifest with app shortcuts for quick access to Emergency Mode and Assessment
- Created install prompts for both Android and iOS devices with proper PWA standards
- Optimized for mobile performance with reduced animations and improved scrolling
- Added network status indicators and offline mode notifications
- Implemented fallback offline pages and error handling for disconnected scenarios
- Enhanced query client with offline-aware retry logic and extended cache times
- Mobile-first responsive design optimized for emergency medical field use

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

### Mobile App Development

**Capacitor Framework Integration**
- **Capacitor Core**: Cross-platform native runtime enabling Android/iOS development from existing React web app
- **Capacitor Android**: Native Android platform with WebView rendering maintaining 90%+ code reuse
- **Capacitor Camera**: Native camera access for patient documentation and incident photography
- **Capacitor Geolocation**: GPS and location services for emergency incident location tracking
- **Capacitor Device**: Device information and platform detection for medical device compatibility
- **Capacitor Network**: Network status monitoring for offline/online emergency response scenarios
- **Capacitor Preferences**: Secure local storage for offline patient data and emergency assessment storage

**Android App Capabilities**
- Native Android APK/AAB generation ready for Google Play Store deployment
- Offline functionality critical for emergency medical services in remote locations
- Camera integration for patient and incident documentation
- GPS tracking for accurate emergency location reporting
- Secure local data storage meeting medical privacy requirements
- Professional app experience optimized for emergency response workflows