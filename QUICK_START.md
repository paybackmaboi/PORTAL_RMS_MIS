# Quick Start Guide - Integrated Academic Management System

## Prerequisites

Before starting, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

## Step 1: Database Setup

1. **Start MySQL Server**
   ```bash
   # Windows
   net start mysql
   
   # macOS/Linux
   sudo systemctl start mysql
   ```

2. **Create Database**
   ```sql
   CREATE DATABASE academic_management;
   ```

3. **Configure Database Connection**
   ```bash
   # Copy environment file
   cp enrollment-system/env.example enrollment-system/.env
   
   # Edit .env with your database credentials
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=academic_management
   DB_USER=root
   DB_PASSWORD=your_password
   ```

## Step 2: Enrollment System Setup

1. **Install Backend Dependencies**
   ```bash
   cd enrollment-system
   npm install
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

3. **Start Backend Server**
   ```bash
   npm run dev
   # Server runs on http://localhost:3001
   ```

4. **Start Frontend (New Terminal)**
   ```bash
   cd client
   npm start
   # Frontend runs on http://localhost:3000
   ```

## Step 3: Access the System

1. **Open Browser**: Navigate to `http://localhost:3000`

2. **Login with Demo Credentials**:
   - **Student**: `student@example.com` / `password123`
   - **Registrar**: `registrar@example.com` / `password123`
   - **Admin**: `admin@example.com` / `password123`

## Step 4: Test Basic Functionality

### Student Workflow
1. Login as a student
2. Browse available courses
3. Enroll in a course
4. View enrollment history

### Registrar Workflow
1. Login as registrar
2. View all enrollments
3. Approve/reject enrollments
4. Manage course status

### Admin Workflow
1. Login as admin
2. Create new courses
3. Manage student accounts
4. View system statistics

## System Features

### Enrollment System (Port 3001)
- ✅ Student registration and authentication
- ✅ Course catalog and enrollment
- ✅ Enrollment approval workflow
- ✅ Role-based access control
- ✅ Real-time statistics dashboard

### Integration Points
- 🔄 Shared database across all systems
- 🔄 Unified authentication (JWT)
- 🔄 Cross-system data synchronization
- 🔄 Role-based access control

## Development Commands

### Backend Development
```bash
# Start development server
npm run dev

# Run tests
npm test

# Check linting
npm run lint
```

### Frontend Development
```bash
# Start development server
cd client
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   ```bash
   # Check MySQL service
   mysql --version
   
   # Test connection
   mysql -u root -p
   ```

2. **Port Already in Use**
   ```bash
   # Change port in .env
   ENROLLMENT_PORT=3002
   ```

3. **CORS Errors**
   ```bash
   # Check frontend URL in backend CORS config
   FRONTEND_URL=http://localhost:3000
   ```

4. **Module Not Found**
   ```bash
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

### Logs and Debugging

1. **Backend Logs**: Check terminal output
2. **Frontend Errors**: Check browser console (F12)
3. **Database Logs**: Check MySQL error logs

## Next Steps

### Complete System Setup
1. **MIS System** (Port 3002) - Administrative dashboard
2. **RMS System** (Port 3003) - Records management
3. **Grading System** (Port 3004) - Grade management
4. **Scheduling System** (Port 3005) - Course scheduling

### Production Deployment
1. Set `NODE_ENV=production`
2. Configure production database
3. Set secure JWT secret
4. Enable HTTPS
5. Configure reverse proxy

## API Testing

### Test Authentication
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"password123"}'
```

### Test Course API
```bash
curl -X GET http://localhost:3001/api/courses \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Enrollment API
```bash
curl -X GET http://localhost:3001/api/enrollment/my-enrollments \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MySQL)       │
│   Port 3000     │    │   Port 3001     │    │   Port 3306     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## File Structure

```
INTEGRATIONS/
├── shared/                    # Shared components
│   ├── database/
│   ├── middleware/
│   └── utils/
├── enrollment-system/         # Enrollment module
│   ├── client/               # React frontend
│   ├── models/               # Database models
│   ├── routes/               # API routes
│   └── server.js             # Express server
├── mis-system/               # Management system
├── rms-system/               # Records system
├── grading-system/           # Grading system
├── scheduling-system/         # Scheduling system
└── integration-gateway/      # API gateway
```

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review the comprehensive documentation
3. Check system logs for error details
4. Verify database connectivity

## Quick Commands Reference

```bash
# Start all services (development)
cd enrollment-system && npm run dev
cd client && npm start

# Database operations
mysql -u root -p academic_management

# Check system status
curl http://localhost:3001/api/health

# View logs
tail -f enrollment-system/logs/app.log
```

## Success Indicators

✅ **System is running correctly when**:
- Backend responds to health check
- Frontend loads without errors
- Database connection established
- Authentication works
- Course enrollment functions properly
- Role-based access works correctly

🎉 **Ready for development when**:
- All tests pass
- No console errors
- Database tables created
- Demo users can login
- Basic CRUD operations work 