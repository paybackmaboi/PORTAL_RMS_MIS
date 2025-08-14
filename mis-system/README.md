# MIS System - Management Information System

A comprehensive Management Information System for academic administration, providing analytics, reporting, and management capabilities for educational institutions.

## Features

### Core Functionality
- **Dashboard & Analytics**: Real-time insights and comprehensive analytics
- **Report Generation**: Automated report creation with various formats
- **Department Management**: Comprehensive department administration
- **Faculty Management**: Faculty information and performance tracking
- **Multi-role Support**: Admin, Registrar, and Faculty access levels

### Key Capabilities
- Real-time dashboard with key metrics
- Advanced analytics with interactive charts
- Report generation and management
- Department and faculty administration
- Role-based access control
- Integration with other academic systems
- Professional and responsive UI

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI framework
- **TailwindCSS** - Styling
- **React Router** - Navigation
- **React Hook Form** - Form handling
- **Recharts** - Data visualization
- **Axios** - HTTP client

## Database Schema

### Core Tables
- `users` - Shared user authentication
- `departments` - Academic departments
- `faculty` - Faculty information
- `reports` - Generated reports and metadata

### Relationships
- Faculty belongs to Department
- Reports belong to Users
- Departments have multiple Faculty members

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Setup Steps

1. **Clone and Navigate**
   ```bash
   cd mis-system
   ```

2. **Install Backend Dependencies**
   ```bash
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

5. **Database Setup**
   ```sql
   CREATE DATABASE academic_management;
   ```

6. **Start the Application**
   ```bash
   # Start backend (from mis-system directory)
   npm run dev

   # Start frontend (in new terminal)
   npm run client
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (admin only)
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Dashboard
- `GET /api/dashboard/overview` - Dashboard overview
- `GET /api/dashboard/department/:id` - Department dashboard
- `GET /api/dashboard/faculty` - Faculty dashboard
- `GET /api/dashboard/analytics` - Analytics data

### Reports
- `GET /api/reports` - Get all reports
- `GET /api/reports/my-reports` - Get user's reports
- `POST /api/reports` - Create new report
- `PUT /api/reports/:id` - Update report
- `DELETE /api/reports/:id` - Delete report
- `POST /api/reports/:id/generate` - Generate report

### Analytics
- `GET /api/analytics/enrollment` - Enrollment analytics
- `GET /api/analytics/faculty` - Faculty analytics
- `GET /api/analytics/departments` - Department analytics
- `GET /api/analytics/financial` - Financial analytics
- `GET /api/analytics/academic` - Academic analytics

### Admin
- `GET /api/admin/departments` - Get departments
- `POST /api/admin/departments` - Create department
- `PUT /api/admin/departments/:id` - Update department
- `GET /api/admin/faculty` - Get faculty
- `POST /api/admin/faculty` - Create faculty
- `PUT /api/admin/faculty/:id` - Update faculty

## User Roles

### Admin
- Full system access
- User management
- Department and faculty management
- All reports and analytics
- System configuration

### Registrar
- Student and enrollment management
- Academic reports
- Department statistics
- Faculty information (read-only)

### Faculty
- Personal dashboard
- Course-related reports
- Student information
- Academic analytics

## Integration

### With Other Systems
The MIS system integrates with:
- **Enrollment System** - Student data and course enrollments
- **RMS System** - Student records and documents
- **Grading System** - Academic performance data
- **Scheduling System** - Course schedules and timetables

### API Communication
- RESTful APIs for data exchange
- Shared authentication system
- Real-time data synchronization
- Unified reporting across systems

## Security Features

- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet.js security headers

## Development

### Project Structure
```
mis-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── index.js
│   └── package.json
├── models/                 # Database models
├── routes/                 # API routes
├── server.js              # Express server
└── package.json
```

### Running in Development
```bash
# Backend with hot reload
npm run dev

# Frontend with hot reload
npm run client

# Both concurrently
npm run dev
```

### Building for Production
```bash
# Build frontend
npm run build

# Start production server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**MIS System** - Empowering educational institutions with comprehensive management and analytics capabilities.