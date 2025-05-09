const { LiveClass, User, Course, Activity } = require('../models');

// @desc    Get all live classes
// @route   GET /api/live-classes
// @access  Private
const getAllLiveClasses = async (req, res) => {
  try {
    // Query parameters
    const { 
      courseId, 
      teacherId, 
      status, 
      fromDate, 
      toDate,
      schoolId,
      upcoming = false,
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
    
    // Filter by teacher
    if (teacherId) {
      query.teacherId = teacherId;
    } else if (req.user.role === 'teacher') {
      // If user is a teacher, only show their live classes
      query.teacherId = req.user._id;
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }
    
    // Filter by date range
    if (fromDate && toDate) {
      const startDate = new Date(fromDate);
      const endDate = new Date(toDate);
      
      query.startTime = { $gte: startDate, $lte: endDate };
    }
    
    // Filter for upcoming classes
    if (upcoming === 'true') {
      query.startTime = { $gte: new Date() };
      query.status = { $in: ['scheduled', 'ongoing'] };
    }
    
    // If user is a student, only show classes for their courses
    if (req.user.role === 'student') {
      // Get courses enrolled by this student
      const student = await User.findById(req.user._id).populate('subjects');
      const courseIds = student.subjects.map(course => course._id);
      
      if (courseIds.length === 0) {
        return res.json({
          liveClasses: [],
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
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get live classes
    const liveClasses = await LiveClass.find(query)
      .populate('teacherId', 'firstName lastName email profileImage')
      .populate('courseId', 'name code gradeLevel section')
      .skip(skip)
      .limit(Number(limit))
      .sort({ startTime: 1 });
    
    // Get total count for pagination
    const total = await LiveClass.countDocuments(query);
    
    res.json({
      liveClasses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting live classes: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get live class by ID
// @route   GET /api/live-classes/:id
// @access  Private
const getLiveClassById = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id)
      .populate('teacherId', 'firstName lastName email profileImage')
      .populate('courseId', 'name code gradeLevel section')
      .populate('createdBy', 'firstName lastName')
      .populate('attendees.studentId', 'firstName lastName profileImage');
    
    if (!liveClass) {
      return res.status(404).json({ message: 'Live class not found' });
    }
    
    // Check if user has permission to view this live class
    // Super admin can view any live class
    // Others can only view live classes from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (liveClass.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view live classes from your school' 
        });
      }
      
      // Students can only view live classes for their courses
      if (req.user.role === 'student') {
        const student = await User.findById(req.user._id);
        
        if (!student.subjects.includes(liveClass.courseId._id)) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view live classes for your courses' 
          });
        }
      }
    }
    
    // Get course details
    const course = await Course.findById(liveClass.courseId)
      .populate('enrolledStudents', 'firstName lastName email profileImage');
    
    // Calculate attendance stats
    const enrolledCount = course.enrolledStudents.length;
    const attendedCount = liveClass.attendees.length;
    const attendanceRate = enrolledCount > 0 
      ? (attendedCount / enrolledCount) * 100 
      : 0;
    
    res.json({ 
      liveClass,
      courseStudents: course.enrolledStudents,
      stats: {
        enrolledCount,
        attendedCount,
        attendanceRate: parseFloat(attendanceRate.toFixed(2))
      }
    });
  } catch (error) {
    console.error(`Error getting live class: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create live class
// @route   POST /api/live-classes
// @access  Private (Teachers, School Admin, Super Admin)
const createLiveClass = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can create live classes
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can create live classes' 
      });
    }
    
    const { 
      title, 
      description, 
      teacherId, 
      courseId, 
      startTime, 
      endTime, 
      meetingLink,
      materials,
      schoolId
    } = req.body;
    
    // Determine which school ID to use
    let liveClassSchoolId;
    
    if (req.user.role === 'super_admin' && schoolId) {
      // Super admin can specify any school
      liveClassSchoolId = schoolId;
    } else {
      // Others can only create live classes for their school
      liveClassSchoolId = req.user.schoolId;
    }
    
    // Check if course exists and belongs to the school
    const course = await Course.findOne({ 
      _id: courseId,
      schoolId: liveClassSchoolId
    });
    
    if (!course) {
      return res.status(400).json({ 
        message: 'Invalid course ID or course does not belong to this school' 
      });
    }
    
    // Determine teacher ID
    let classTeacherId;
    
    // If teacherId is provided
    if (teacherId) {
      // If user is a teacher, they can only create live classes for themselves
      if (req.user.role === 'teacher' && teacherId !== req.user._id.toString()) {
        return res.status(403).json({ 
          message: 'Teachers can only create live classes for themselves' 
        });
      }
      
      // Check if teacher exists and belongs to the school
      const teacher = await User.findOne({ 
        _id: teacherId,
        role: 'teacher',
        schoolId: liveClassSchoolId
      });
      
      if (!teacher) {
        return res.status(400).json({ 
          message: 'Invalid teacher ID or teacher does not belong to this school' 
        });
      }
      
      classTeacherId = teacherId;
    } 
    // If teacherId is not provided and user is a teacher
    else if (req.user.role === 'teacher') {
      classTeacherId = req.user._id;
    }
    // If teacherId is not provided and user is an admin
    else {
      // Use course's teacher if available
      classTeacherId = course.teacherId || null;
      
      if (!classTeacherId) {
        return res.status(400).json({ 
          message: 'Teacher ID is required or course must have an assigned teacher' 
        });
      }
    }
    
    // Create live class
    const newLiveClass = new LiveClass({
      title,
      description,
      teacherId: classTeacherId,
      courseId,
      schoolId: liveClassSchoolId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      status: 'scheduled',
      meetingLink,
      materials: materials || [],
      createdBy: req.user._id
    });
    
    // Save live class
    await newLiveClass.save();
    
    // Log activity
    const activity = new Activity({
      title: 'Live Class Scheduled',
      description: `${title} was scheduled for ${course.name} (${course.code}) on ${new Date(startTime).toLocaleDateString()}`,
      type: 'live-class-scheduled',
      schoolId: liveClassSchoolId,
      userId: req.user._id,
      refId: newLiveClass._id,
      refModel: 'LiveClass',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.status(201).json({ 
      message: 'Live class created successfully',
      liveClass: newLiveClass
    });
  } catch (error) {
    console.error(`Error creating live class: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update live class
// @route   PUT /api/live-classes/:id
// @access  Private (Teachers, School Admin, Super Admin)
const updateLiveClass = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can update live classes
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can update live classes' 
      });
    }
    
    const liveClassId = req.params.id;
    
    // Find live class
    const liveClass = await LiveClass.findById(liveClassId);
    
    if (!liveClass) {
      return res.status(404).json({ message: 'Live class not found' });
    }
    
    // Check if user has permission to update this live class
    // Super admin can update any live class
    // Others can only update live classes from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (liveClass.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only update live classes from your school' 
        });
      }
      
      // Teachers can only update their own live classes
      if (
        req.user.role === 'teacher' && 
        liveClass.teacherId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ 
          message: 'Access denied. Teachers can only update their own live classes' 
        });
      }
    }
    
    const { 
      title, 
      description, 
      startTime, 
      endTime, 
      status,
      meetingLink,
      materials,
      recordingUrl
    } = req.body;
    
    // Update fields
    if (title) liveClass.title = title;
    if (description !== undefined) liveClass.description = description;
    if (startTime) liveClass.startTime = new Date(startTime);
    if (endTime) liveClass.endTime = new Date(endTime);
    if (status) liveClass.status = status;
    if (meetingLink !== undefined) liveClass.meetingLink = meetingLink;
    if (recordingUrl !== undefined) liveClass.recordingUrl = recordingUrl;
    if (materials) liveClass.materials = materials;
    
    // Save live class
    await liveClass.save();
    
    // Get course info for activity log
    const course = await Course.findById(liveClass.courseId);
    
    // Log activity
    const activity = new Activity({
      title: 'Live Class Updated',
      description: `${liveClass.title} for ${course.name} (${course.code}) was updated`,
      type: 'live-class-updated',
      schoolId: liveClass.schoolId,
      userId: req.user._id,
      refId: liveClass._id,
      refModel: 'LiveClass',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Live class updated successfully',
      liveClass
    });
  } catch (error) {
    console.error(`Error updating live class: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete live class
// @route   DELETE /api/live-classes/:id
// @access  Private (School Admin, Super Admin)
const deleteLiveClass = async (req, res) => {
  try {
    // Only school admins and super admins can delete live classes
    if (req.user.role !== 'school_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can delete live classes' 
      });
    }
    
    const liveClassId = req.params.id;
    
    // Find live class
    const liveClass = await LiveClass.findById(liveClassId);
    
    if (!liveClass) {
      return res.status(404).json({ message: 'Live class not found' });
    }
    
    // Check if user has permission to delete this live class
    // Super admin can delete any live class
    // School admin can only delete live classes from their school
    if (
      req.user.role === 'school_admin' && 
      liveClass.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only delete live classes from your school' 
      });
    }
    
    // Check if live class is ongoing
    if (liveClass.status === 'ongoing') {
      return res.status(400).json({ 
        message: 'Cannot delete an ongoing live class' 
      });
    }
    
    // Get course info for activity log
    const course = await Course.findById(liveClass.courseId);
    
    // Delete live class
    await LiveClass.findByIdAndDelete(liveClassId);
    
    // Log activity
    const activity = new Activity({
      title: 'Live Class Deleted',
      description: `${liveClass.title} for ${course.name} (${course.code}) was deleted`,
      type: 'live-class-deleted',
      schoolId: liveClass.schoolId,
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ message: 'Live class deleted successfully' });
  } catch (error) {
    console.error(`Error deleting live class: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Record student attendance in live class
// @route   POST /api/live-classes/:id/attend
// @access  Private
const recordAttendance = async (req, res) => {
  try {
    const liveClassId = req.params.id;
    const { studentId, joinTime, leaveTime, duration } = req.body;
    
    // Find live class
    const liveClass = await LiveClass.findById(liveClassId);
    
    if (!liveClass) {
      return res.status(404).json({ message: 'Live class not found' });
    }
    
    // Determine which student ID to use
    let attendeeId;
    
    // If studentId is provided
    if (studentId) {
      // Only teachers and admins can record attendance for other students
      if (
        req.user.role !== 'teacher' && 
        req.user.role !== 'school_admin' && 
        req.user.role !== 'super_admin'
      ) {
        return res.status(403).json({ 
          message: 'Access denied. Only teachers and admins can record attendance for other students' 
        });
      }
      
      // Check if student exists and is enrolled in the course
      const student = await User.findOne({ 
        _id: studentId,
        role: 'student',
        schoolId: liveClass.schoolId,
        subjects: { $in: [liveClass.courseId] }
      });
      
      if (!student) {
        return res.status(400).json({ 
          message: 'Invalid student ID or student not enrolled in this course' 
        });
      }
      
      attendeeId = studentId;
    } 
    // If studentId is not provided and user is a student
    else if (req.user.role === 'student') {
      // Check if student is enrolled in the course
      const student = await User.findById(req.user._id);
      
      if (!student.subjects.includes(liveClass.courseId)) {
        return res.status(403).json({ 
          message: 'Access denied. You are not enrolled in this course' 
        });
      }
      
      attendeeId = req.user._id;
    }
    // If studentId is not provided and user is not a student
    else {
      return res.status(400).json({ message: 'Student ID is required' });
    }
    
    // Check if student already attended
    const existingAttendee = liveClass.attendees.find(
      attendee => attendee.studentId.toString() === attendeeId.toString()
    );
    
    if (existingAttendee) {
      // Update existing attendance record
      existingAttendee.joinTime = joinTime ? new Date(joinTime) : existingAttendee.joinTime;
      existingAttendee.leaveTime = leaveTime ? new Date(leaveTime) : existingAttendee.leaveTime;
      existingAttendee.duration = duration || existingAttendee.duration;
    } else {
      // Add new attendance record
      liveClass.attendees.push({
        studentId: attendeeId,
        joinTime: joinTime ? new Date(joinTime) : new Date(),
        leaveTime: leaveTime ? new Date(leaveTime) : null,
        duration: duration || 0
      });
    }
    
    // Save live class
    await liveClass.save();
    
    // Get student info for activity log
    const student = await User.findById(attendeeId);
    
    // Get course info for activity log
    const course = await Course.findById(liveClass.courseId);
    
    // Log activity
    const activity = new Activity({
      title: 'Live Class Attendance',
      description: `${student.firstName} ${student.lastName} attended ${liveClass.title} for ${course.name} (${course.code})`,
      type: 'live-class-attendance',
      schoolId: liveClass.schoolId,
      userId: req.user._id,
      refId: liveClass._id,
      refModel: 'LiveClass',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Attendance recorded successfully',
      liveClass
    });
  } catch (error) {
    console.error(`Error recording attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllLiveClasses,
  getLiveClassById,
  createLiveClass,
  updateLiveClass,
  deleteLiveClass,
  recordAttendance
};