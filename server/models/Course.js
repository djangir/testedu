const mongoose = require('mongoose');
const uniqueValidator = require('mongoose-unique-validator');

// Define schedule schema for embedding in course
const scheduleSchema = new mongoose.Schema({
  day: {
    type: String,
    required: true,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  },
  startTime: {
    type: String,
    required: true,
    match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  endTime: {
    type: String,
    required: true,
    match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
  }
});

// Define the schema
const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100
  },
  courseCode: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  gradeLevel: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  schedule: [scheduleSchema],
  maxStudents: {
    type: Number,
    default: 30
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create a compound index for grade, section, and school
courseSchema.index({ gradeLevel: 1, section: 1, schoolId: 1 });

// Add unique validator plugin
courseSchema.plugin(uniqueValidator, { message: '{PATH} already exists' });

// Create virtual fields for related data
courseSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'courseId',
  justOne: false
});

courseSchema.virtual('liveClasses', {
  ref: 'LiveClass',
  localField: '_id',
  foreignField: 'courseId',
  justOne: false
});

courseSchema.virtual('grades', {
  ref: 'Grade',
  localField: '_id',
  foreignField: 'courseId',
  justOne: false
});

courseSchema.virtual('attendances', {
  ref: 'Attendance',
  localField: '_id',
  foreignField: 'courseId',
  justOne: false
});

// Create model from schema
const Course = mongoose.model('Course', courseSchema);

module.exports = Course;