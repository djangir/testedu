const { Course, User, Activity } = require('../models');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private
const getAllCourses = async (req, res) => {
  try {
    // Query parameters
    const { 
      schoolId, 
      teacherId, 
      gradeLevel, 
      section, 
      academicYear,
      isActive,
      page = 1, 
      limit = 10, 
      search 
    } = req.query;
    
    // Build query object
    const query = {};
    
    // If user is not super admin, restrict to user's school
    if (req.user.role !== 'super_admin') {
      query.schoolId = req.user.schoolId;
    } 
    // Otherwise, if schoolId is provided, filter by it
    else if (schoolId) {
      query.schoolId = schoolId;
    }
    
    // Apply filters
    if (teacherId) {
      query.teacherId = teacherId;
    }
    
    if (gradeLevel) {
      query.gradeLevel = gradeLevel;
    }
    
    if (section) {
      query.section = section;
    }
    
    if (academicYear) {
      query.academicYear = academicYear;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    // Search by name or code if provided
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get courses
    const courses = await Course.find(query)
      .populate('teacherId', 'firstName lastName')
      .skip(skip)
      .limit(Number(limit))
      .sort({ name: 1 });
    
    // Get total count for pagination
    const total = await Course.countDocuments(query);
    
    res.json({
      courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting courses: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get course by ID
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacherId', 'firstName lastName email profileImage')
      .populate('createdBy', 'firstName lastName');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user has permission to view this course
    // Super admin can view any course
    // Others can only view courses from their school
    if (
      req.user.role !== 'super_admin' && 
      (!req.user.schoolId || req.user.schoolId.toString() !== course.schoolId.toString())
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to view this course' 
      });
    }
    
    // Get enrolled students
    const enrolledStudents = await User.find({
      _id: { $in: course.enrolledStudents },
      role: 'student'
    }).select('firstName lastName email profileImage gradeLevel section');
    
    res.json({ 
      course,
      enrolledStudents
    });
  } catch (error) {
    console.error(`Error getting course: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private (Super Admin, School Admin)
const createCourse = async (req, res) => {
  try {
    // Check if user has permission to create courses
    if (req.user.role !== 'super_admin' && req.user.role !== 'school_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can create courses' 
      });
    }
    
    // Extract course data
    const { 
      name, 
      code, 
      description, 
      gradeLevel, 
      section, 
      teacherId, 
      syllabus, 
      schedule,
      academicYear,
      maxStudents,
      schoolId
    } = req.body;
    
    // Determine which school ID to use
    let courseSchoolId;
    
    if (req.user.role === 'super_admin' && schoolId) {
      // Super admin can specify any school
      courseSchoolId = schoolId;
    } else {
      // School admin can only create courses for their school
      courseSchoolId = req.user.schoolId;
    }
    
    // Check if course with this code already exists in the school
    const existingCourse = await Course.findOne({ 
      code,
      schoolId: courseSchoolId
    });
    
    if (existingCourse) {
      return res.status(400).json({ 
        message: 'Course already exists with this code in this school' 
      });
    }
    
    // If teacherId is provided, ensure teacher exists and belongs to the school
    if (teacherId) {
      const teacher = await User.findOne({ 
        _id: teacherId,
        role: 'teacher',
        schoolId: courseSchoolId
      });
      
      if (!teacher) {
        return res.status(400).json({ 
          message: 'Invalid teacher ID or teacher does not belong to this school' 
        });
      }
    }
    
    // Create course
    const newCourse = new Course({
      name,
      code,
      description,
      gradeLevel,
      section,
      schoolId: courseSchoolId,
      teacherId: teacherId || null,
      syllabus: syllabus || [],
      schedule: schedule || [],
      academicYear,
      maxStudents: maxStudents || 50,
      createdBy: req.user._id
    });
    
    // Save course
    await newCourse.save();
    
    // Log activity
    const activity = new Activity({
      title: 'New Course Created',
      description: `${name} (${code}) was created for ${gradeLevel}-${section}`,
      type: 'course-created',
      schoolId: courseSchoolId,
      userId: req.user._id,
      refId: newCourse._id,
      refModel: 'Course',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.status(201).json({ 
      message: 'Course created successfully',
      course: newCourse
    });
  } catch (error) {
    console.error(`Error creating course: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Super Admin, School Admin, Teacher of the course)
const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Find course
    let course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user has permission to update this course
    // Super admin can update any course
    // School admin can only update courses from their school
    // Teacher can only update their own courses
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (req.user.schoolId.toString() !== course.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only update courses from your school' 
        });
      }
      
      // Teachers can only update their own courses
      if (
        req.user.role === 'teacher' && 
        (!course.teacherId || course.teacherId.toString() !== req.user._id.toString())
      ) {
        return res.status(403).json({ 
          message: 'Access denied. Teachers can only update their own courses' 
        });
      }
    }
    
    // Extract updateable fields
    const { 
      name, 
      description, 
      teacherId, 
      syllabus, 
      schedule,
      isActive
    } = req.body;
    
    // Update fields
    if (name) course.name = name;
    if (description !== undefined) course.description = description;
    
    // Teachers cannot change the teacher assignment or active status
    if (req.user.role !== 'teacher') {
      if (teacherId !== undefined) {
        // Verify teacher exists and belongs to the same school
        if (teacherId) {
          const teacher = await User.findOne({ 
            _id: teacherId,
            role: 'teacher',
            schoolId: course.schoolId
          });
          
          if (!teacher) {
            return res.status(400).json({ 
              message: 'Invalid teacher ID or teacher does not belong to this school' 
            });
          }
        }
        
        course.teacherId = teacherId || null;
      }
      
      if (isActive !== undefined) {
        course.isActive = isActive;
      }
    }
    
    // Update syllabus and schedule
    if (syllabus) course.syllabus = syllabus;
    if (schedule) course.schedule = schedule;
    
    // Save course
    await course.save();
    
    // Log activity
    const activity = new Activity({
      title: 'Course Updated',
      description: `${course.name} (${course.code}) was updated`,
      type: 'course-updated',
      schoolId: course.schoolId,
      userId: req.user._id,
      refId: course._id,
      refModel: 'Course',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    console.error(`Error updating course: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Super Admin, School Admin)
const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Only admins can delete courses
    if (req.user.role !== 'super_admin' && req.user.role !== 'school_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can delete courses' 
      });
    }
    
    // Find course
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // School admins can only delete courses from their school
    if (
      req.user.role === 'school_admin' && 
      req.user.schoolId.toString() !== course.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only delete courses from your school' 
      });
    }
    
    // Check if course has enrolled students
    if (course.enrolledStudents.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course with enrolled students. Deactivate it instead.' 
      });
    }
    
    // Delete course
    await Course.findByIdAndDelete(courseId);
    
    // Log activity
    const activity = new Activity({
      title: 'Course Deleted',
      description: `${course.name} (${course.code}) was deleted`,
      type: 'course-deleted',
      schoolId: course.schoolId,
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error(`Error deleting course: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Enroll student in course
// @route   POST /api/courses/:id/enroll
// @access  Private (Super Admin, School Admin, Teacher of the course)
const enrollStudent = async (req, res) => {
  try {
    const courseId = req.params.id;
    const { studentId } = req.body;
    
    if (!studentId) {
      return res.status(400).json({ message: 'Student ID is required' });
    }
    
    // Find course
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course is active
    if (!course.isActive) {
      return res.status(400).json({ message: 'Cannot enroll in inactive course' });
    }
    
    // Check if user has permission
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (req.user.schoolId.toString() !== course.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only enroll students in courses from your school' 
        });
      }
      
      // Teachers can only enroll students in their own courses
      if (
        req.user.role === 'teacher' && 
        (!course.teacherId || course.teacherId.toString() !== req.user._id.toString())
      ) {
        return res.status(403).json({ 
          message: 'Access denied. Teachers can only enroll students in their own courses' 
        });
      }
    }
    
    // Find student
    const student = await User.findOne({ 
      _id: studentId,
      role: 'student',
      schoolId: course.schoolId
    });
    
    if (!student) {
      return res.status(400).json({ 
        message: 'Invalid student ID or student does not belong to this school' 
      });
    }
    
    // Check if student is already enrolled
    if (course.enrolledStudents.includes(studentId)) {
      return res.status(400).json({ message: 'Student is already enrolled in this course' });
    }
    
    // Check if course has reached max capacity
    if (course.enrolledStudents.length >= course.maxStudents) {
      return res.status(400).json({ message: 'Course has reached maximum capacity' });
    }
    
    // Enroll student
    course.enrolledStudents.push(studentId);
    
    // Save course
    await course.save();
    
    // Add course to student's subjects
    if (!student.subjects.includes(courseId)) {
      student.subjects.push(courseId);
      await student.save();
    }
    
    // Log activity
    const activity = new Activity({
      title: 'Student Enrolled in Course',
      description: `${student.firstName} ${student.lastName} was enrolled in ${course.name} (${course.code})`,
      type: 'student-enrollment',
      schoolId: course.schoolId,
      userId: req.user._id,
      refId: course._id,
      refModel: 'Course',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Student enrolled successfully',
      course
    });
  } catch (error) {
    console.error(`Error enrolling student: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove student from course
// @route   DELETE /api/courses/:id/enroll/:studentId
// @access  Private (Super Admin, School Admin, Teacher of the course)
const removeStudent = async (req, res) => {
  try {
    const courseId = req.params.id;
    const { studentId } = req.params;
    
    // Find course
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user has permission
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (req.user.schoolId.toString() !== course.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only remove students from courses in your school' 
        });
      }
      
      // Teachers can only remove students from their own courses
      if (
        req.user.role === 'teacher' && 
        (!course.teacherId || course.teacherId.toString() !== req.user._id.toString())
      ) {
        return res.status(403).json({ 
          message: 'Access denied. Teachers can only remove students from their own courses' 
        });
      }
    }
    
    // Check if student is enrolled
    if (!course.enrolledStudents.includes(studentId)) {
      return res.status(400).json({ message: 'Student is not enrolled in this course' });
    }
    
    // Remove student
    course.enrolledStudents = course.enrolledStudents.filter(
      id => id.toString() !== studentId
    );
    
    // Save course
    await course.save();
    
    // Remove course from student's subjects
    await User.findByIdAndUpdate(studentId, {
      $pull: { subjects: courseId }
    });
    
    // Find student for activity log
    const student = await User.findById(studentId);
    
    // Log activity
    const activity = new Activity({
      title: 'Student Removed from Course',
      description: `${student ? student.firstName + ' ' + student.lastName : 'Student'} was removed from ${course.name} (${course.code})`,
      type: 'student-enrollment',
      schoolId: course.schoolId,
      userId: req.user._id,
      refId: course._id,
      refModel: 'Course',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Student removed successfully',
      course
    });
  } catch (error) {
    console.error(`Error removing student: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  removeStudent
};