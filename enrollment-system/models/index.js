const User = require('./User');
const Student = require('./Student');
const Course = require('./Course');
const Enrollment = require('./Enrollment');
const Document = require('./Document');
const Subject = require('./Subject');

// User associations
User.hasOne(Student, { foreignKey: 'user_id', as: 'student' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Student associations
Student.hasMany(Enrollment, { foreignKey: 'student_id', as: 'enrollments' });
Enrollment.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Course associations
Course.hasMany(Enrollment, { foreignKey: 'course_id', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

// Subject associations - simplified for direct enrollment
// Subjects are now directly related to enrollments through year_level and semester

// Enrollment associations
Enrollment.hasMany(Document, { foreignKey: 'enrollment_id', as: 'documents' });
Document.belongsTo(Enrollment, { foreignKey: 'enrollment_id', as: 'enrollment' });

// User approval associations
User.hasMany(Enrollment, { foreignKey: 'approved_by', as: 'approvedEnrollments' });
Enrollment.belongsTo(User, { foreignKey: 'approved_by', as: 'approver' });

// User document verification associations
User.hasMany(Document, { foreignKey: 'verified_by', as: 'verifiedDocuments' });
Document.belongsTo(User, { foreignKey: 'verified_by', as: 'verifier' });

module.exports = {
  User,
  Student,
  Course,
  Enrollment,
  Document,
  Subject
};
