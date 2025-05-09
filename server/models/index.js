const User = require('./User');
const School = require('./School');
const Course = require('./Course');

// Constants
const USER_ROLES = {
  SUPER_ADMIN: 'super-admin',
  SCHOOL_ADMIN: 'school-admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
  PARENT: 'parent'
};

const SCHOOL_TYPES = {
  PRIMARY: 'primary',
  SECONDARY: 'secondary',
  COLLEGE: 'college',
  UNIVERSITY: 'university',
  COACHING: 'coaching',
  OTHER: 'other'
};

const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  ABSENT: 'absent',
  LATE: 'late',
  EXCUSED: 'excused'
};

const LIVE_CLASS_STATUS = {
  SCHEDULED: 'scheduled',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const GRADE_TYPES = {
  QUIZ: 'quiz',
  HOMEWORK: 'homework',
  MIDTERM: 'midterm',
  FINAL: 'final',
  PROJECT: 'project',
  OTHER: 'other'
};

const ACTIVITY_TYPES = {
  ANNOUNCEMENT: 'announcement',
  EVENT: 'event',
  REMINDER: 'reminder',
  GRADE_UPDATE: 'grade-update',
  STUDENT_ENROLLMENT: 'student-enrollment',
  ATTENDANCE_MARKED: 'attendance-marked',
  OTHER: 'other'
};

// Export all models
module.exports = {
  User,
  School,
  Course,
  // Constants
  USER_ROLES,
  SCHOOL_TYPES,
  ATTENDANCE_STATUS,
  LIVE_CLASS_STATUS,
  GRADE_TYPES,
  ACTIVITY_TYPES
};