# Integrated Academic Management System

A comprehensive academic management system with five interconnected modules:

## System Modules

1. **Enrollment System** - Student registration and course enrollment
2. **MIS (Management Information System)** - Administrative dashboard and reporting
3. **RMS (Records Management System)** - Student records and document management
4. **Grading System** - Academic performance tracking and grade management
5. **Scheduling System** - Course scheduling and timetable management

## Architecture

- **Frontend**: React + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: MySQL with Sequelize ORM
- **Integration**: RESTful APIs with shared authentication

## Project Structure

```
INTEGRATIONS/
├── shared/
│   ├── database/
│   ├── middleware/
│   └── utils/
├── enrollment-system/
├── mis-system/
├── rms-system/
├── grading-system/
├── scheduling-system/
└── integration-gateway/
```

## Setup Instructions

1. Install dependencies for all systems
2. Configure MySQL database
3. Set up environment variables
4. Start all services

## Integration Features

- Single sign-on across all systems
- Shared student data
- Real-time data synchronization
- Cross-system notifications
- Unified reporting dashboard

## Getting Started

See individual system README files for detailed setup instructions. 