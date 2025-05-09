const mongoose = require('mongoose');

// LiveClass schema
const liveClassSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Live class title is required'],
    trim: true
  },
  description: {
    type: String,
    default: null
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Teacher ID is required']
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course ID is required']
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: [true, 'School ID is required']
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required']
  },
  status: {
    type: String,
    enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  meetingLink: {
    type: String,
    default: null
  },
  recordingUrl: {
    type: String,
    default: null
  },
  materials: [{
    title: String,
    fileUrl: String,
    type: {
      type: String,
      enum: ['document', 'presentation', 'video', 'link', 'other']
    }
  }],
  attendees: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinTime: Date,
    leaveTime: Date,
    duration: Number // in minutes
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
liveClassSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Add virtual field for duration
liveClassSchema.virtual('duration').get(function() {
  return (this.endTime - this.startTime) / (1000 * 60); // Return duration in minutes
});

// Add virtual field for attendance count
liveClassSchema.virtual('attendanceCount').get(function() {
  return this.attendees.length;
});

// Export LiveClass model
const LiveClass = mongoose.model('LiveClass', liveClassSchema);

module.exports = LiveClass;