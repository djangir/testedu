const Joi = require('joi');

/**
 * Middleware to validate request data using Joi schemas
 * @param {Object} schema - Joi validation schema
 * @returns {Function} - Express middleware function
 */
const validateWithJoi = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: errorMessages 
      });
    }
    
    next();
  };
};

// Validation schemas
const validationSchemas = {
  // User schemas
  userSchema: Joi.object({
    firstName: Joi.string().required().trim().min(2).max(50),
    lastName: Joi.string().required().trim().min(2).max(50),
    username: Joi.string().required().trim().min(3).max(30).alphanum(),
    email: Joi.string().required().email(),
    password: Joi.string().required().min(6),
    role: Joi.string().valid('super-admin', 'school-admin', 'teacher', 'student', 'parent'),
    schoolId: Joi.number().when('role', { 
      is: Joi.valid('school-admin', 'teacher', 'student'), 
      then: Joi.required(), 
      otherwise: Joi.optional() 
    }),
    profileImage: Joi.string().uri().optional(),
    gradeLevel: Joi.string().when('role', {
      is: 'student',
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
    section: Joi.string().when('role', {
      is: 'student',
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
    phoneNumber: Joi.string().optional(),
    address: Joi.string().optional(),
    dateOfBirth: Joi.date().optional(),
    joinDate: Joi.date().default(Date.now),
    isActive: Joi.boolean().default(true)
  }),
  
  // Authentication schemas
  loginSchema: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),
  
  // School schema
  schoolSchema: Joi.object({
    name: Joi.string().required().trim().min(3).max(100),
    address: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    country: Joi.string().required(),
    zipCode: Joi.string().required(),
    phoneNumber: Joi.string().required(),
    email: Joi.string().required().email(),
    website: Joi.string().uri().optional(),
    logoUrl: Joi.string().uri().optional(),
    founded: Joi.number().optional(),
    description: Joi.string().optional(),
    type: Joi.string().valid('primary', 'secondary', 'college', 'university', 'coaching', 'other').required(),
    isActive: Joi.boolean().default(true)
  }),
  
  // Course schema
  courseSchema: Joi.object({
    name: Joi.string().required().trim().min(3).max(100),
    courseCode: Joi.string().required(),
    description: Joi.string().optional(),
    gradeLevel: Joi.string().required(),
    section: Joi.string().required(),
    schoolId: Joi.number().required(),
    teacherId: Joi.number().required(),
    startDate: Joi.date().optional(),
    endDate: Joi.date().optional(),
    schedule: Joi.array().items(
      Joi.object({
        day: Joi.string().valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday').required(),
        startTime: Joi.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
        endTime: Joi.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required()
      })
    ).optional(),
    maxStudents: Joi.number().optional(),
    isActive: Joi.boolean().default(true)
  }),
  
  // Live class schema
  liveClassSchema: Joi.object({
    title: Joi.string().required().trim().min(3).max(100),
    description: Joi.string().optional(),
    courseId: Joi.number().required(),
    teacherId: Joi.number().required(),
    startTime: Joi.date().required(),
    endTime: Joi.date().required(),
    status: Joi.string().valid('scheduled', 'ongoing', 'completed', 'cancelled').default('scheduled'),
    recordingUrl: Joi.string().uri().optional(),
    meetingUrl: Joi.string().uri().optional(),
    materialUrl: Joi.string().uri().optional()
  }),
  
  // Grade schema
  gradeSchema: Joi.object({
    studentId: Joi.number().required(),
    courseId: Joi.number().required(),
    assignmentName: Joi.string().required(),
    type: Joi.string().valid('quiz', 'homework', 'midterm', 'final', 'project', 'other').required(),
    score: Joi.number().required(),
    maxScore: Joi.number().required(),
    weight: Joi.number().default(1),
    date: Joi.date().default(Date.now),
    comments: Joi.string().optional()
  }),
  
  // Attendance schema
  attendanceSchema: Joi.object({
    studentId: Joi.number().required(),
    courseId: Joi.number().required(),
    date: Joi.date().required(),
    status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
    notes: Joi.string().optional()
  }),
  
  // Activity schema
  activitySchema: Joi.object({
    title: Joi.string().required().trim().min(3).max(100),
    description: Joi.string().required(),
    date: Joi.date().default(Date.now),
    type: Joi.string().valid('announcement', 'event', 'reminder', 'grade-update', 'student-enrollment', 'attendance-marked', 'other').required(),
    userId: Joi.number().optional(),
    refId: Joi.number().optional()
  })
};

module.exports = {
  validateWithJoi,
  validationSchemas
};