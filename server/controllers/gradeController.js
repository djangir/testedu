const { Grade, User, Course, Activity } = require('../models');

// @desc    Get all grades
// @route   GET /api/grades
// @access  Private
const getAllGrades = async (req, res) => {
  try {
    // Query parameters
    const { 
      courseId, 
      studentId, 
      term, 
      academicYear,
      isPublished,
      schoolId,
      page = 1, 
      limit = 10 
    } = req.query;
    
    // Build query object
    const query = {};
    
    // If not super admin, restrict to user's school
    if (req.user.role !== 'super_admin') {
      query.schoolId = req.user.schoolId;
    } 
    // Otherwise, if schoolId is provided, filter by it
    else if (schoolId) {
      query.schoolId = schoolId;
    }
    
    // Filter by course
    if (courseId) {
      query.courseId = courseId;
    }
    
    // Filter by student
    if (studentId) {
      query.studentId = studentId;
    } else if (req.user.role === 'student') {
      // If user is a student, only show their own grades
      query.studentId = req.user._id;
    } else if (req.user.role === 'parent') {
      // If user is a parent, only show grades for their children
      const children = await User.find({ parentId: req.user._id }).select('_id');
      const childrenIds = children.map(child => child._id);
      
      if (childrenIds.length === 0) {
        return res.json({
          grades: [],
          pagination: {
            total: 0,
            page: Number(page),
            limit: Number(limit),
            pages: 0
          }
        });
      }
      
      query.studentId = { $in: childrenIds };
    }
    
    // Filter by teacher (show grades for courses they teach)
    if (req.user.role === 'teacher' && !courseId) {
      // Get courses taught by this teacher
      const teacherCourses = await Course.find({ teacherId: req.user._id }).select('_id');
      const courseIds = teacherCourses.map(course => course._id);
      
      if (courseIds.length === 0) {
        return res.json({
          grades: [],
          pagination: {
            total: 0,
            page: Number(page),
            limit: Number(limit),
            pages: 0
          }
        });
      }
      
      query.courseId = { $in: courseIds };
    }
    
    // Filter by term
    if (term) {
      query.term = term;
    }
    
    // Filter by academic year
    if (academicYear) {
      query.academicYear = academicYear;
    }
    
    // Filter by publish status
    if (isPublished !== undefined) {
      query.isPublished = isPublished === 'true';
    }
    
    // For students and parents, only show published grades
    if (req.user.role === 'student' || req.user.role === 'parent') {
      query.isPublished = true;
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get grades
    const grades = await Grade.find(query)
      .populate('studentId', 'firstName lastName email profileImage gradeLevel section')
      .populate('courseId', 'name code gradeLevel section')
      .populate('gradedBy', 'firstName lastName')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    
    // Get total count for pagination
    const total = await Grade.countDocuments(query);
    
    res.json({
      grades,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting grades: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get grade by ID
// @route   GET /api/grades/:id
// @access  Private
const getGradeById = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate('studentId', 'firstName lastName email profileImage gradeLevel section')
      .populate('courseId', 'name code gradeLevel section')
      .populate('gradedBy', 'firstName lastName');
    
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }
    
    // Check if user has permission to view this grade
    // Super admin can view any grade
    // Others can only view grades from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (grade.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view grades from your school' 
        });
      }
      
      // Students can only view their own grades
      if (req.user.role === 'student' && grade.studentId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view your own grades' 
        });
      }
      
      // Parents can only view grades for their children
      if (req.user.role === 'parent') {
        const children = await User.find({ parentId: req.user._id }).select('_id');
        const childrenIds = children.map(child => child._id.toString());
        
        if (!childrenIds.includes(grade.studentId._id.toString())) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view grades for your children' 
          });
        }
      }
      
      // Teachers can only view grades for their courses
      if (req.user.role === 'teacher') {
        const course = await Course.findById(grade.courseId);
        
        if (!course || course.teacherId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view grades for your courses' 
          });
        }
      }
      
      // Students and parents can only view published grades
      if ((req.user.role === 'student' || req.user.role === 'parent') && !grade.isPublished) {
        return res.status(403).json({ 
          message: 'Access denied. This grade has not been published yet' 
        });
      }
    }
    
    res.json({ grade });
  } catch (error) {
    console.error(`Error getting grade: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create grade
// @route   POST /api/grades
// @access  Private (Teachers, School Admin, Super Admin)
const createGrade = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can create grades
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can create grades' 
      });
    }
    
    const { 
      studentId, 
      courseId, 
      academicYear, 
      term, 
      assessments, 
      finalGrade,
      isPublished,
      schoolId
    } = req.body;
    
    // Determine which school ID to use
    let gradeSchoolId;
    
    if (req.user.role === 'super_admin' && schoolId) {
      // Super admin can specify any school
      gradeSchoolId = schoolId;
    } else {
      // Others can only create grades for their school
      gradeSchoolId = req.user.schoolId;
    }
    
    // Check if course exists and belongs to the school
    const course = await Course.findOne({ 
      _id: courseId,
      schoolId: gradeSchoolId
    });
    
    if (!course) {
      return res.status(400).json({ 
        message: 'Invalid course ID or course does not belong to this school' 
      });
    }
    
    // If teacher, check if they teach this course
    if (
      req.user.role === 'teacher' && 
      course.teacherId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only create grades for courses you teach' 
      });
    }
    
    // Check if student exists, is enrolled in the course, and belongs to the school
    const student = await User.findOne({ 
      _id: studentId,
      role: 'student',
      schoolId: gradeSchoolId,
      subjects: { $in: [courseId] }
    });
    
    if (!student) {
      return res.status(400).json({ 
        message: 'Invalid student ID or student not enrolled in this course' 
      });
    }
    
    // Check if grade already exists for this student, course, and term
    const existingGrade = await Grade.findOne({
      studentId,
      courseId,
      academicYear,
      term
    });
    
    if (existingGrade) {
      return res.status(400).json({ 
        message: 'Grade already exists for this student, course, and term' 
      });
    }
    
    // Create grade
    const newGrade = new Grade({
      studentId,
      courseId,
      schoolId: gradeSchoolId,
      academicYear,
      term,
      assessments: assessments || [],
      finalGrade: finalGrade || {
        score: 0,
        letterGrade: 'F',
        passingStatus: 'pending',
        remarks: ''
      },
      isPublished: isPublished || false,
      gradedBy: req.user._id
    });
    
    // Save grade
    await newGrade.save();
    
    // Log activity
    const activity = new Activity({
      title: 'Grade Created',
      description: `Grade was created for ${student.firstName} ${student.lastName} in ${course.name} (${course.code}) for ${term}`,
      type: 'grade-update',
      schoolId: gradeSchoolId,
      userId: req.user._id,
      refId: newGrade._id,
      refModel: 'Grade',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.status(201).json({ 
      message: 'Grade created successfully',
      grade: newGrade
    });
  } catch (error) {
    console.error(`Error creating grade: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update grade
// @route   PUT /api/grades/:id
// @access  Private (Teachers, School Admin, Super Admin)
const updateGrade = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can update grades
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can update grades' 
      });
    }
    
    const gradeId = req.params.id;
    
    // Find grade
    const grade = await Grade.findById(gradeId);
    
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }
    
    // Check if user has permission to update this grade
    // Super admin can update any grade
    // Others can only update grades from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (grade.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only update grades from your school' 
        });
      }
      
      // Teachers can only update grades for their courses
      if (req.user.role === 'teacher') {
        const course = await Course.findById(grade.courseId);
        
        if (!course || course.teacherId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ 
            message: 'Access denied. You can only update grades for your courses' 
          });
        }
      }
    }
    
    const { assessments, finalGrade, isPublished } = req.body;
    
    // Update fields
    if (assessments) grade.assessments = assessments;
    if (finalGrade) grade.finalGrade = { ...grade.finalGrade, ...finalGrade };
    if (isPublished !== undefined) grade.isPublished = isPublished;
    
    // Update grader
    grade.gradedBy = req.user._id;
    
    // Save grade
    await grade.save();
    
    // Get student info for activity log
    const student = await User.findById(grade.studentId);
    
    // Get course info for activity log
    const course = await Course.findById(grade.courseId);
    
    // Log activity
    const activity = new Activity({
      title: 'Grade Updated',
      description: `Grade was updated for ${student.firstName} ${student.lastName} in ${course.name} (${course.code})`,
      type: 'grade-update',
      schoolId: grade.schoolId,
      userId: req.user._id,
      refId: grade._id,
      refModel: 'Grade',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Grade updated successfully',
      grade
    });
  } catch (error) {
    console.error(`Error updating grade: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete grade
// @route   DELETE /api/grades/:id
// @access  Private (School Admin, Super Admin)
const deleteGrade = async (req, res) => {
  try {
    // Only school admins and super admins can delete grades
    if (req.user.role !== 'school_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can delete grades' 
      });
    }
    
    const gradeId = req.params.id;
    
    // Find grade
    const grade = await Grade.findById(gradeId);
    
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }
    
    // Check if user has permission to delete this grade
    // Super admin can delete any grade
    // School admin can only delete grades from their school
    if (
      req.user.role === 'school_admin' && 
      grade.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only delete grades from your school' 
      });
    }
    
    // Get student info for activity log
    const student = await User.findById(grade.studentId);
    
    // Get course info for activity log
    const course = await Course.findById(grade.courseId);
    
    // Delete grade
    await Grade.findByIdAndDelete(gradeId);
    
    // Log activity
    const activity = new Activity({
      title: 'Grade Deleted',
      description: `Grade was deleted for ${student.firstName} ${student.lastName} in ${course.name} (${course.code})`,
      type: 'grade-deleted',
      schoolId: grade.schoolId,
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    console.error(`Error deleting grade: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student grade report
// @route   GET /api/grades/report/:studentId
// @access  Private
const getStudentGradeReport = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear } = req.query;
    
    // Check if user has permission to view this student's grades
    // Super admin can view any student's grades
    // School admin can view any student's grades from their school
    // Teachers can view grades for students in their courses
    // Parents can view grades for their children
    // Students can only view their own grades
    
    if (req.user.role === 'student' && studentId !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Access denied. You can only view your own grades' 
      });
    }
    
    if (req.user.role === 'parent') {
      const children = await User.find({ parentId: req.user._id }).select('_id');
      const childrenIds = children.map(child => child._id.toString());
      
      if (!childrenIds.includes(studentId)) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view grades for your children' 
        });
      }
    }
    
    // Get student
    const student = await User.findById(studentId);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if user has permission to view this student's grades
    if (req.user.role !== 'super_admin' && req.user.role !== 'school_admin') {
      // Check if same school
      if (student.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view grades from your school' 
        });
      }
      
      // Teachers can only view grades for their students
      if (req.user.role === 'teacher') {
        // Get courses taught by this teacher
        const teacherCourses = await Course.find({ teacherId: req.user._id }).select('_id');
        const courseIds = teacherCourses.map(course => course._id.toString());
        
        // Check if student is enrolled in any of the teacher's courses
        const isTeacherStudent = student.subjects.some(
          subject => courseIds.includes(subject.toString())
        );
        
        if (!isTeacherStudent) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view grades for students in your courses' 
          });
        }
      }
    }
    
    // Build query object
    const query = {
      studentId,
      isPublished: true
    };
    
    if (academicYear) {
      query.academicYear = academicYear;
    }
    
    // Get all published grades for this student
    const grades = await Grade.find(query)
      .populate('courseId', 'name code gradeLevel section')
      .sort({ createdAt: -1 });
    
    // Group grades by term
    const gradesByTerm = {};
    
    grades.forEach(grade => {
      if (!gradesByTerm[grade.term]) {
        gradesByTerm[grade.term] = [];
      }
      
      gradesByTerm[grade.term].push(grade);
    });
    
    // Calculate overall GPA and stats
    let totalScore = 0;
    let totalCourses = grades.length;
    let passingCourses = 0;
    
    grades.forEach(grade => {
      totalScore += grade.finalGrade.score;
      
      if (grade.finalGrade.passingStatus === 'pass') {
        passingCourses++;
      }
    });
    
    const overallScore = totalCourses > 0 ? totalScore / totalCourses : 0;
    let overallLetterGrade = 'F';
    
    // Assign letter grade based on score
    if (overallScore >= 90) {
      overallLetterGrade = 'A';
    } else if (overallScore >= 80) {
      overallLetterGrade = 'B';
    } else if (overallScore >= 70) {
      overallLetterGrade = 'C';
    } else if (overallScore >= 60) {
      overallLetterGrade = 'D';
    }
    
    const overallStats = {
      totalCourses,
      passingCourses,
      failingCourses: totalCourses - passingCourses,
      overallScore: parseFloat(overallScore.toFixed(2)),
      overallLetterGrade,
      passingRate: totalCourses > 0 ? parseFloat(((passingCourses / totalCourses) * 100).toFixed(2)) : 0
    };
    
    res.json({
      student: {
        id: student._id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        gradeLevel: student.gradeLevel,
        section: student.section,
        profileImage: student.profileImage
      },
      gradesByTerm,
      overallStats,
      academicYear: academicYear || 'All'
    });
  } catch (error) {
    console.error(`Error getting student grade report: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllGrades,
  getGradeById,
  createGrade,
  updateGrade,
  deleteGrade,
  getStudentGradeReport
};