const { Attendance, Course, User, Activity } = require('../models');

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res) => {
  try {
    // Query parameters
    const { 
      courseId, 
      studentId, 
      date, 
      fromDate, 
      toDate,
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
      query['records.studentId'] = studentId;
    }
    
    // Filter by date
    if (date) {
      // Match specific date
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      query.date = { $gte: startOfDay, $lte: endOfDay };
    } 
    // Or filter by date range
    else if (fromDate && toDate) {
      const startDate = new Date(fromDate);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    // If user is a student, only show their own attendance
    if (req.user.role === 'student') {
      query['records.studentId'] = req.user._id;
    }
    
    // If user is a teacher, only show attendance for their courses
    if (req.user.role === 'teacher') {
      // Get courses taught by this teacher
      const teacherCourses = await Course.find({ teacherId: req.user._id }).select('_id');
      const courseIds = teacherCourses.map(course => course._id);
      
      if (courseIds.length === 0) {
        return res.json({
          attendance: [],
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
    
    // Get attendance records
    const attendance = await Attendance.find(query)
      .populate('courseId', 'name code gradeLevel section')
      .populate('markedBy', 'firstName lastName')
      .skip(skip)
      .limit(Number(limit))
      .sort({ date: -1 });
    
    // Get total count for pagination
    const total = await Attendance.countDocuments(query);
    
    res.json({
      attendance,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(`Error getting attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get attendance by ID
// @route   GET /api/attendance/:id
// @access  Private
const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('courseId', 'name code gradeLevel section')
      .populate('markedBy', 'firstName lastName')
      .populate('records.studentId', 'firstName lastName');
    
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    // Check if user has permission to view this attendance record
    // Super admin can view any attendance
    // Others can only view attendance from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (attendance.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only view attendance from your school' 
        });
      }
      
      // Students can only view their own attendance
      if (req.user.role === 'student') {
        const studentAttendance = attendance.records.find(
          record => record.studentId._id.toString() === req.user._id.toString()
        );
        
        if (!studentAttendance) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view your own attendance' 
          });
        }
      }
      
      // Teachers can only view attendance for their courses
      if (req.user.role === 'teacher') {
        const course = await Course.findById(attendance.courseId);
        
        if (!course || course.teacherId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ 
            message: 'Access denied. You can only view attendance for your courses' 
          });
        }
      }
    }
    
    res.json({ attendance });
  } catch (error) {
    console.error(`Error getting attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create attendance record
// @route   POST /api/attendance
// @access  Private (Teachers, School Admin, Super Admin)
const createAttendance = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can create attendance records
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can create attendance records' 
      });
    }
    
    const { courseId, date, records, schoolId } = req.body;
    
    // Determine which school ID to use
    let attendanceSchoolId;
    
    if (req.user.role === 'super_admin' && schoolId) {
      // Super admin can specify any school
      attendanceSchoolId = schoolId;
    } else {
      // Others can only create attendance for their school
      attendanceSchoolId = req.user.schoolId;
    }
    
    // Check if course exists and belongs to the school
    const course = await Course.findOne({ 
      _id: courseId,
      schoolId: attendanceSchoolId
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
        message: 'Access denied. You can only create attendance for courses you teach' 
      });
    }
    
    // Check if attendance record already exists for this course and date
    const existingAttendance = await Attendance.findOne({
      courseId,
      date: {
        $gte: new Date(date).setHours(0, 0, 0, 0),
        $lte: new Date(date).setHours(23, 59, 59, 999)
      }
    });
    
    if (existingAttendance) {
      return res.status(400).json({ 
        message: 'Attendance record already exists for this course and date' 
      });
    }
    
    // Validate attendance records
    for (const record of records) {
      // Check if student exists, is enrolled in the course, and belongs to the school
      const student = await User.findOne({ 
        _id: record.studentId,
        role: 'student',
        schoolId: attendanceSchoolId,
        subjects: { $in: [courseId] }
      });
      
      if (!student) {
        return res.status(400).json({ 
          message: `Invalid student ID or student not enrolled in this course: ${record.studentId}` 
        });
      }
    }
    
    // Create attendance record
    const newAttendance = new Attendance({
      courseId,
      date: new Date(date),
      records,
      schoolId: attendanceSchoolId,
      markedBy: req.user._id
    });
    
    // Save attendance record
    await newAttendance.save();
    
    // Log activity
    const activity = new Activity({
      title: 'Attendance Marked',
      description: `Attendance was marked for ${course.name} (${course.code}) on ${new Date(date).toLocaleDateString()}`,
      type: 'attendance-marked',
      schoolId: attendanceSchoolId,
      userId: req.user._id,
      refId: newAttendance._id,
      refModel: 'Attendance',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.status(201).json({ 
      message: 'Attendance record created successfully',
      attendance: newAttendance
    });
  } catch (error) {
    console.error(`Error creating attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Private (Teachers, School Admin, Super Admin)
const updateAttendance = async (req, res) => {
  try {
    // Only teachers, school admins, and super admins can update attendance records
    if (
      req.user.role !== 'teacher' && 
      req.user.role !== 'school_admin' && 
      req.user.role !== 'super_admin'
    ) {
      return res.status(403).json({ 
        message: 'Access denied. Only teachers and admins can update attendance records' 
      });
    }
    
    const attendanceId = req.params.id;
    
    // Find attendance record
    const attendance = await Attendance.findById(attendanceId);
    
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    // Check if user has permission to update this attendance record
    // Super admin can update any attendance
    // Others can only update attendance from their school
    if (req.user.role !== 'super_admin') {
      // Check if same school
      if (attendance.schoolId.toString() !== req.user.schoolId.toString()) {
        return res.status(403).json({ 
          message: 'Access denied. You can only update attendance from your school' 
        });
      }
      
      // Teachers can only update attendance for their courses
      if (req.user.role === 'teacher') {
        const course = await Course.findById(attendance.courseId);
        
        if (!course || course.teacherId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ 
            message: 'Access denied. You can only update attendance for your courses' 
          });
        }
      }
    }
    
    const { records } = req.body;
    
    // Update attendance records
    attendance.records = records;
    attendance.markedBy = req.user._id;
    
    // Save attendance record
    await attendance.save();
    
    // Get course info for activity log
    const course = await Course.findById(attendance.courseId);
    
    // Log activity
    const activity = new Activity({
      title: 'Attendance Updated',
      description: `Attendance was updated for ${course.name} (${course.code}) on ${attendance.date.toLocaleDateString()}`,
      type: 'attendance-marked',
      schoolId: attendance.schoolId,
      userId: req.user._id,
      refId: attendance._id,
      refModel: 'Attendance',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ 
      message: 'Attendance record updated successfully',
      attendance
    });
  } catch (error) {
    console.error(`Error updating attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private (School Admin, Super Admin)
const deleteAttendance = async (req, res) => {
  try {
    // Only school admins and super admins can delete attendance records
    if (req.user.role !== 'school_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Access denied. Only admins can delete attendance records' 
      });
    }
    
    const attendanceId = req.params.id;
    
    // Find attendance record
    const attendance = await Attendance.findById(attendanceId);
    
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    // Check if user has permission to delete this attendance record
    // Super admin can delete any attendance
    // School admin can only delete attendance from their school
    if (
      req.user.role === 'school_admin' && 
      attendance.schoolId.toString() !== req.user.schoolId.toString()
    ) {
      return res.status(403).json({ 
        message: 'Access denied. You can only delete attendance from your school' 
      });
    }
    
    // Get course info for activity log
    const course = await Course.findById(attendance.courseId);
    
    // Delete attendance record
    await Attendance.findByIdAndDelete(attendanceId);
    
    // Log activity
    const activity = new Activity({
      title: 'Attendance Deleted',
      description: `Attendance was deleted for ${course.name} (${course.code}) on ${attendance.date.toLocaleDateString()}`,
      type: 'attendance-deleted',
      schoolId: attendance.schoolId,
      userId: req.user._id,
      refId: req.user._id,
      refModel: 'User',
      visibility: 'school'
    });
    
    await activity.save();
    
    res.json({ message: 'Attendance record deleted successfully' });
  } catch (error) {
    console.error(`Error deleting attendance: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/statistics
// @access  Private
const getAttendanceStatistics = async (req, res) => {
  try {
    // Query parameters
    const { 
      courseId, 
      studentId, 
      fromDate, 
      toDate,
      schoolId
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
    
    // Filter by date range
    if (fromDate && toDate) {
      const startDate = new Date(fromDate);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    // If user is a student, only show their own attendance
    if (req.user.role === 'student' || studentId) {
      query['records.studentId'] = studentId || req.user._id;
    }
    
    // If user is a teacher, only show attendance for their courses
    if (req.user.role === 'teacher' && !courseId) {
      // Get courses taught by this teacher
      const teacherCourses = await Course.find({ teacherId: req.user._id }).select('_id');
      const courseIds = teacherCourses.map(course => course._id);
      
      if (courseIds.length === 0) {
        return res.json({
          statistics: {
            totalDays: 0,
            presentCount: 0,
            absentCount: 0,
            lateCount: 0,
            excusedCount: 0,
            attendanceRate: 0
          }
        });
      }
      
      query.courseId = { $in: courseIds };
    }
    
    // Get attendance records
    const attendanceRecords = await Attendance.find(query);
    
    // Calculate statistics
    let totalDays = attendanceRecords.length;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;
    
    // For student-specific statistics
    if (req.user.role === 'student' || studentId) {
      const targetStudentId = studentId || req.user._id.toString();
      
      attendanceRecords.forEach(record => {
        const studentRecord = record.records.find(
          r => r.studentId.toString() === targetStudentId
        );
        
        if (studentRecord) {
          switch (studentRecord.status) {
            case 'present':
              presentCount++;
              break;
            case 'absent':
              absentCount++;
              break;
            case 'late':
              lateCount++;
              break;
            case 'excused':
              excusedCount++;
              break;
          }
        }
      });
    } 
    // For course/school statistics
    else {
      attendanceRecords.forEach(record => {
        record.records.forEach(studentRecord => {
          switch (studentRecord.status) {
            case 'present':
              presentCount++;
              break;
            case 'absent':
              absentCount++;
              break;
            case 'late':
              lateCount++;
              break;
            case 'excused':
              excusedCount++;
              break;
          }
        });
      });
    }
    
    // Calculate attendance rate
    const totalRecords = presentCount + absentCount + lateCount + excusedCount;
    const attendanceRate = totalRecords > 0 
      ? ((presentCount + lateCount) / totalRecords) * 100 
      : 0;
    
    res.json({
      statistics: {
        totalDays,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        attendanceRate: parseFloat(attendanceRate.toFixed(2))
      }
    });
  } catch (error) {
    console.error(`Error getting attendance statistics: ${error.message}`);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAttendance,
  getAttendanceById,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceStatistics
};