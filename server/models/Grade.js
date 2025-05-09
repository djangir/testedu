const mongoose = require('mongoose');

// Grade schema
const gradeSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student ID is required']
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
  academicYear: {
    type: String,
    required: [true, 'Academic year is required']
  },
  term: {
    type: String,
    enum: ['first_term', 'mid_term', 'final_term', 'semester_1', 'semester_2', 'other'],
    required: [true, 'Term is required']
  },
  assessments: [{
    title: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['quiz', 'test', 'exam', 'assignment', 'project', 'presentation', 'other'],
      required: true
    },
    maxScore: {
      type: Number,
      required: true
    },
    score: {
      type: Number,
      required: true
    },
    weight: {
      type: Number, // Percentage weight of this assessment in the final grade
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    remarks: String
  }],
  finalGrade: {
    score: {
      type: Number,
      default: 0
    },
    letterGrade: {
      type: String,
      default: null
    },
    passingStatus: {
      type: String,
      enum: ['pass', 'fail', 'incomplete', 'pending'],
      default: 'pending'
    },
    remarks: String
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  gradedBy: {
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

// Add virtual field for average assessment score
gradeSchema.virtual('averageAssessmentScore').get(function() {
  if (this.assessments.length === 0) return 0;
  
  let totalWeightedScore = 0;
  let totalWeight = 0;
  
  this.assessments.forEach(assessment => {
    const percentage = (assessment.score / assessment.maxScore) * 100;
    totalWeightedScore += percentage * assessment.weight;
    totalWeight += assessment.weight;
  });
  
  return totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
});

// Calculate final grade whenever assessments are updated
gradeSchema.pre('save', function(next) {
  // Update the finalGrade.score with the average assessment score
  if (this.assessments.length > 0) {
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    this.assessments.forEach(assessment => {
      const percentage = (assessment.score / assessment.maxScore) * 100;
      totalWeightedScore += percentage * assessment.weight;
      totalWeight += assessment.weight;
    });
    
    this.finalGrade.score = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
    
    // Assign letter grade based on score
    if (this.finalGrade.score >= 90) {
      this.finalGrade.letterGrade = 'A';
    } else if (this.finalGrade.score >= 80) {
      this.finalGrade.letterGrade = 'B';
    } else if (this.finalGrade.score >= 70) {
      this.finalGrade.letterGrade = 'C';
    } else if (this.finalGrade.score >= 60) {
      this.finalGrade.letterGrade = 'D';
    } else {
      this.finalGrade.letterGrade = 'F';
    }
    
    // Determine pass/fail status
    if (this.finalGrade.score >= 60) {
      this.finalGrade.passingStatus = 'pass';
    } else {
      this.finalGrade.passingStatus = 'fail';
    }
  }
  
  this.updatedAt = Date.now();
  next();
});

// Export Grade model
const Grade = mongoose.model('Grade', gradeSchema);

module.exports = Grade;