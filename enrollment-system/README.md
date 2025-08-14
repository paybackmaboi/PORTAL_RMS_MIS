# Enrollment System

A comprehensive student enrollment management system built with Node.js, Express, Sequelize, and React.

## 🚀 Features

### Core Functionality
- **Student Registration & Authentication**
  - New student registration with profile creation
  - Returning student login
  - JWT-based authentication
  - Password hashing with bcrypt

- **Course Management**
  - CRUD operations for courses
  - Course status tracking (active/inactive)
  - Enrollment capacity management
  - Course statistics and analytics

- **Enrollment Processing**
  - Multi-step enrollment application
  - Document upload and management
  - Enrollment status tracking (pending/approved/rejected/enrolled/dropped)
  - Admin verification dashboard

- **Student Management**
  - Student profile management
  - Enrollment history
  - Student statistics
  - Bulk operations (admin only)

- **Document Management**
  - File upload (JPEG, PNG, PDF)
  - Document verification system
  - Secure file storage
  - File size validation (5MB limit)

- **Admin Dashboard**
  - Enrollment verification
  - Course management
  - Student management
  - System statistics

## 🏗️ Architecture

### Database Schema

#### `users` Table
- `id` - Primary key
- `email` - Unique email address
- `password` - Hashed password
- `role` - User role (student/admin/registrar)
- `isActive` - Account status
- `lastLogin` - Last login timestamp
- `createdAt` - Account creation date
- `updatedAt` - Last update date

#### `students` Table
- `id` - Primary key
- `userId` - Foreign key to users table
- `studentNumber` - Unique student number
- `firstName` - Student's first name
- `lastName` - Student's last name
- `phoneNumber` - Contact number
- `dateOfBirth` - Date of birth
- `studentType` - New or returning student
- `courseInterest` - Preferred course
- `status` - Student status (active/inactive/suspended)
- `createdAt` - Profile creation date
- `updatedAt` - Last update date

#### `courses` Table
- `id` - Primary key
- `code` - Course code (unique)
- `name` - Course name
- `description` - Course description
- `duration` - Course duration
- `units` - Credit units
- `department` - Department
- `semester` - Semester
- `academicYear` - Academic year
- `status` - Course status (active/inactive)
- `maxEnrollment` - Maximum enrollment capacity
- `currentEnrollment` - Current enrollment count
- `createdAt` - Course creation date
- `updatedAt` - Last update date

#### `enrollments` Table
- `id` - Primary key
- `studentId` - Foreign key to students table
- `courseId` - Foreign key to courses table
- `academicYear` - Academic year
- `semester` - Semester
- `status` - Enrollment status
- `submittedAt` - Submission date
- `approvedBy` - Approver user ID
- `approvedAt` - Approval date
- `notes` - Admin notes
- Personal data fields (fullName, gender, birthDate, etc.)
- Family information fields
- Educational background fields
- `selectedSubjects` - JSON field for selected subjects
- `enrollmentData` - JSON field for additional data
- `createdAt` - Enrollment creation date
- `updatedAt` - Last update date

#### `documents` Table
- `id` - Primary key
- `enrollmentId` - Foreign key to enrollments table
- `documentType` - Type of document
- `fileName` - Stored filename
- `originalName` - Original filename
- `filePath` - File path
- `fileSize` - File size in bytes
- `mimeType` - File MIME type
- `uploadedAt` - Upload date
- `status` - Document status (pending/verified/rejected)
- `verifiedBy` - Verifier user ID
- `verifiedAt` - Verification date
- `notes` - Verification notes
- `createdAt` - Document creation date
- `updatedAt` - Last update date

## 🛠️ Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd enrollment-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # JWT Configuration
   JWT_SECRET=your-secret-key
   
   # Frontend URL
   FRONTEND_URL=http://localhost:3000
   ```

4. **Database Setup**
   The system will automatically:
   - Create the `enroll_db` database if it doesn't exist
   - Create all tables with proper relationships
   - Seed initial data (admin users and courses)

5. **Start the server**
   ```bash
   npm start
   ```

6. **Seed initial data (optional)**
   ```bash
   node seeders/initial-data.js
   ```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (admin/registrar)
- `PUT /api/courses/:id` - Update course (admin/registrar)
- `DELETE /api/courses/:id` - Delete course (admin/registrar)
- `GET /api/courses/:id/statistics` - Get course statistics

### Students
- `GET /api/students` - Get all students (admin/registrar)
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create student (admin/registrar)
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student (admin/registrar)
- `GET /api/students/:id/statistics` - Get student statistics

### Enrollments
- `GET /api/enrollment` - Get all enrollments (admin/registrar)
- `GET /api/enrollment/my-enrollments` - Get student's enrollments
- `GET /api/enrollment/:id` - Get enrollment by ID
- `POST /api/enrollment/submit` - Submit enrollment application
- `PUT /api/enrollment/:id` - Update enrollment
- `PUT /api/enrollment/:id/status` - Update enrollment status (admin/registrar)
- `DELETE /api/enrollment/:id` - Delete enrollment (admin/registrar)
- `POST /api/enrollment/upload-document` - Upload document
- `GET /api/enrollment/pending-verification` - Get pending verifications (admin/registrar)
- `PUT /api/enrollment/verify/:id` - Verify enrollment (admin/registrar)

## 🔐 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt password encryption
- **Input Validation** - Express-validator for request validation
- **File Upload Security** - File type and size validation
- **CORS Configuration** - Cross-origin resource sharing
- **Helmet Security** - HTTP headers security
- **Rate Limiting** - Request rate limiting (configurable)

## 📁 Project Structure

```
enrollment-system/
├── models/                 # Database models
│   ├── User.js
│   ├── Student.js
│   ├── Course.js
│   ├── Enrollment.js
│   ├── Document.js
│   └── index.js           # Model associations
├── routes/                # API routes
│   ├── auth.js
│   ├── courses.js
│   ├── students.js
│   └── enrollment.js
├── middleware/            # Custom middleware
│   ├── auth.js
│   └── upload.js
├── seeders/              # Database seeders
│   └── initial-data.js
├── uploads/              # File uploads directory
├── database-config.js    # Database configuration
├── server.js            # Main server file
└── README.md
```

## 🎯 Usage Examples

### Student Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "password123",
    "phoneNumber": "+1234567890",
    "dateOfBirth": "2000-01-01",
    "studentType": "new",
    "courseInterest": "BSIT"
  }'
```

### Student Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

### Submit Enrollment
```bash
curl -X POST http://localhost:5000/api/enrollment/submit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": 1,
    "selectedSubjects": ["IT101", "IT102"],
    "enrollmentData": {
      "fullName": "John Doe",
      "gender": "male",
      "birthDate": "2000-01-01"
    }
  }'
```

## 🔧 Configuration

### Environment Variables
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 3306)
- `DB_USER` - Database username (default: root)
- `DB_PASSWORD` - Database password (default: root)
- `PORT` - Server port (default: 5000)
- `JWT_SECRET` - JWT secret key
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS

### Database Configuration
The system automatically:
- Creates the `enroll_db` database if it doesn't exist
- Syncs all models with the database
- Creates necessary indexes and relationships
- Seeds initial data (admin users and courses)

## 🚀 Deployment

### Production Deployment
1. Set `NODE_ENV=production` in environment variables
2. Configure production database credentials
3. Set up proper JWT secret
4. Configure CORS for production domain
5. Set up file upload directory with proper permissions
6. Use PM2 or similar process manager for Node.js

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Changelog

### Version 1.0.0
- Initial release
- Complete CRUD operations
- Authentication system
- Document upload functionality
- Admin dashboard
- Enrollment processing
- Course management
- Student management 