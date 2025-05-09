const mongoose = require('mongoose');

// Activity schema
const activitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Activity title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Activity description is required']
  },
  type: {
    type: String,
    enum: [
      'announcement', 
      'student-enrollment', 
      'grade-update', 
      'live-class-scheduled', 
      'attendance-marked',
      'assignment-posted',
      'assignment-submitted',
      'user-registered',
      'course-created',
      'system-notification',
      'other'
    ],
    required: [true, 'Activity type is required']
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    default: null
  },
  date: {
    type: Date,
    default: Date.now
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  refId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  refModel: {
    type: String,
    enum: ['User', 'School', 'Course', 'Attendance', 'LiveClass', 'Grade', null],
    default: null
  },
  visibility: {
    type: String,
    enum: ['all', 'school', 'course', 'user'],
    default: 'all'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Add pre-save middleware for updating updatedAt field
activitySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Export Activity model
const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;