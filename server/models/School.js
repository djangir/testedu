const mongoose = require('mongoose');
const uniqueValidator = require('mongoose-unique-validator');

// Define the schema
const schoolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 100
  },
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true
  },
  zipCode: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  website: {
    type: String,
    default: ''
  },
  logoUrl: {
    type: String,
    default: ''
  },
  founded: Number,
  description: String,
  type: {
    type: String,
    required: true,
    enum: ['primary', 'secondary', 'college', 'university', 'coaching', 'other']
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

// Add unique validator plugin
schoolSchema.plugin(uniqueValidator, { message: '{PATH} already exists' });

// Create virtual fields for related data
schoolSchema.virtual('users', {
  ref: 'User',
  localField: '_id',
  foreignField: 'schoolId',
  justOne: false
});

schoolSchema.virtual('courses', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'schoolId',
  justOne: false
});

// Create model from schema
const School = mongoose.model('School', schoolSchema);

module.exports = School;