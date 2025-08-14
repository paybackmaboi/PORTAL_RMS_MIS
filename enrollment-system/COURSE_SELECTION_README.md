# Course Selection & Enrollment System

## Overview
This system allows students to select courses, view available subjects by year level and semester, and enroll in programs. It replaces the old "block subjects" system with a direct, simplified approach.

## Features

### 1. Course Selection
- **Program Selection**: Choose from available programs (BSIT, BSCS, etc.)
- **Year Level Selection**: Select 1st, 2nd, 3rd, or 4th year
- **Semester Selection**: Choose 1st, 2nd, or Summer semester
- **Subject Display**: View all available subjects with details

### 2. Subject Information
Each subject shows:
- Subject Code (e.g., IT 110)
- Subject Name (e.g., Introduction to Computing)
- Units (e.g., 3.0)
- Subject Type (Lecture, Laboratory, Lecture-Laboratory)
- Prerequisites
- Hours per Week

### 3. Enrollment Process
- Select program, year level, and semester
- View available subjects
- Submit enrollment application
- Track enrollment status

## API Endpoints

### Course Selection
- `GET /api/course-selection/programs` - List all available programs
- `GET /api/course-selection/year-levels/:programCode` - Get available year levels
- `GET /api/course-selection/semesters/:programCode/:yearLevel` - Get available semesters
- `GET /api/course-selection/subjects/:programCode/:yearLevel/:semester` - Get subjects for specific criteria
- `GET /api/course-selection/curriculum/:programCode` - Get full curriculum overview

### Enrollment (Full CRUD Operations)
- `GET /api/enrollment/available-subjects` - Get subjects for enrollment (replaces old block-subjects)
- `POST /api/enrollment` - Submit new enrollment
- `GET /api/enrollment/student-enrollments` - Get student's enrollments
- `GET /api/enrollment/:id` - Get specific enrollment with full details
- `PUT /api/enrollment/:id` - Update enrollment (modify subject selection)
- `DELETE /api/enrollment/:id` - Delete/cancel enrollment

## Database Structure

### Tables
- **`courses`** - Academic programs (BSIT, BSCS, etc.)
- **`subjects`** - Individual subjects with year level and semester
- **`enrollments`** - Student enrollment records
- **`students`** - Student information
- **`users`** - User authentication

### Key Fields
- **Subject**: `year_level` (1st, 2nd, 3rd, 4th), `semester` (1st, 2nd, Summer)
- **Course**: `program_type`, `total_units`, `duration_years`
- **Enrollment**: `course_id`, `year_level`, `semester`, `academic_year`

## Usage Examples

### 1. View BSIT First Year First Semester Subjects
```bash
GET /api/course-selection/subjects/BSIT/1st/1st
```

### 2. Get Available Year Levels for BSIT
```bash
GET /api/course-selection/year-levels/BSIT
```

### 3. Submit Enrollment
```bash
POST /api/enrollment
{
  "course_code": "BSIT",
  "year_level": "1st Year",
  "semester": "1st Semester",
  "academic_year": "2024-2025"
}
```

## Testing

### Run Tests
```bash
# Test course selection system
node test-course-selection.js

# Test new enrollment system
node test-new-enrollment.js

# Test complete CRUD operations
node test-crud-operations.js

# Seed BSIT program
node seed-bsit-program.js
```

### Expected Results
- BSIT program should be available
- First Year First Semester should show 9 subjects
- Total units should be calculated correctly
- No "block subject" errors

## Migration from Old System

### What Was Removed
- `BlockSubject` model and table
- `BlockSubjectItem` model and table
- `StudySchedule` model and table
- Complex block subject associations

### What Was Added
- Direct subject queries by year level and semester
- Simplified enrollment process
- Clean API responses
- Better error handling

## Frontend Integration

### React Component
Use the `CourseSelection.js` component to display:
- Program selection dropdown
- Year level and semester selection
- Interactive subject selection cards
- Enrollment form with validation
- Real-time subject selection and unit calculation
- Success/error messaging

### API Integration
```javascript
// Fetch subjects for specific criteria
const response = await axios.get(
  `/api/course-selection/subjects/${programCode}/${yearLevel}/${semester}`
);

// Submit enrollment
const enrollment = await axios.post('/api/enrollment', {
  course_code: 'BSIT',
  year_level: '1st Year',
  semester: '1st Semester',
  academic_year: '2024-2025',
  selected_subjects: [1, 2, 3], // Subject IDs
  notes: 'Optional notes'
});

// Update enrollment
const updatedEnrollment = await axios.put(`/api/enrollment/${enrollmentId}`, {
  selected_subjects: [1, 2, 3, 4],
  notes: 'Updated notes'
});

// Delete enrollment
await axios.delete(`/api/enrollment/${enrollmentId}`);

// Get enrollment details
const enrollmentDetails = await axios.get(`/api/enrollment/${enrollmentId}`);
```

## Troubleshooting

### Common Issues
1. **"No subjects found"** - Check if subjects are seeded correctly
2. **"Course not found"** - Ensure BSIT program is seeded
3. **Database errors** - Verify models are synced correctly

### Debug Steps
1. Run test scripts to verify system
2. Check database for seeded data
3. Verify API endpoints are accessible
4. Check console for error messages

## Future Enhancements
- Subject prerequisites validation
- Enrollment capacity limits
- Advanced filtering options
- Student progress tracking
- Grade management integration
