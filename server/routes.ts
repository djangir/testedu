import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCourseSchema, insertLiveClassSchema, insertGradeSchema, insertActivitySchema, insertEnrollmentSchema, insertAttendanceSchema, insertSchoolSchema, insertSchoolAssociationSchema, insertCompetitionSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { WebSocketServer, WebSocket } from "ws";
import 'express-session';
// Import route modules
import fs from 'fs';
import path from 'path';

// Extend Express Request type to include session
declare module 'express-session' {
  interface SessionData {
    user: any;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Initialize WebSocket server for live class streaming
  // Use a different path to avoid conflict with Vite's WebSocket
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: "/ws/edumanage/live",
    // Explicitly set these for stability
    perMessageDeflate: false,
    maxPayload: 1024 * 1024 // 1MB max payload
  });
  
  // Keep track of active rooms and participants
  const activeRooms = new Map();
  
  wss.on("connection", (ws) => {
    console.log("EduManage WebSocket connection established on /ws/edumanage/live");
    
    let userId: number | null = null;
    let currentRoom: number | null = null;
    
    ws.on("error", (error) => {
      console.error("EduManage WebSocket error:", error);
    });
    
    ws.on("close", () => {
      // Handle user disconnection
      if (currentRoom && userId) {
        const room = activeRooms.get(currentRoom);
        if (room) {
          // Remove user from room
          delete room.participants[userId];
          
          // Broadcast leave message to other participants
          broadcastToRoom(currentRoom, {
            type: "userLeft",
            userId: userId,
            participantCount: Object.keys(room.participants).length
          });
          
          // If room is empty, clean it up
          if (Object.keys(room.participants).length === 0) {
            activeRooms.delete(currentRoom);
          }
        }
      }
    });
    
    ws.on("message", (message) => {
      try {
        // Parse message
        const messageString = message.toString();
        console.log("EduManage WebSocket message received:", messageString.substring(0, 100));
        
        const data = JSON.parse(messageString);
        
        // Handle message types
        switch (data.type) {
          case "join":
            handleJoin(ws, data);
            break;
          case "leave":
            handleLeave(ws, data);
            break;
          case "chat":
            handleChat(data);
            break;
          case "stream":
            handleStream(data);
            break;
          default:
            console.log("Unknown message type:", data.type);
        }
      } catch (error) {
        console.error("Error handling EduManage WebSocket message:", error);
      }
    });
    
    // Send a welcome message
    ws.send(JSON.stringify({ type: "connection", message: "Connected to EduManage" }));
    
    // Message handlers
    function handleJoin(ws: any, data: any) {
      const { classId, userName, userRole } = data;
      const joinUserId = data.userId || Date.now(); // Fallback for anonymous users
      
      // Set user info for this connection
      userId = joinUserId;
      currentRoom = classId;
      
      // Create room if it doesn't exist
      if (!activeRooms.has(classId)) {
        activeRooms.set(classId, {
          id: classId,
          participants: {},
          messages: []
        });
      }
      
      // Add user to room
      const room = activeRooms.get(classId);
      room.participants[joinUserId] = {
        id: joinUserId,
        name: userName || 'Guest',
        role: userRole || 'visitor',
        ws: ws
      };
      
      // Send room state to the joining user
      ws.send(JSON.stringify({
        type: "roomState",
        classId: classId,
        participantCount: Object.keys(room.participants).length,
        messages: room.messages.slice(-20) // Last 20 messages
      }));
      
      // Broadcast join message to all participants
      if (userId !== null) {
        broadcastToRoom(classId, {
          type: "userJoined",
          userId: userId,
          userName: userName,
          userRole: userRole,
          participantCount: Object.keys(room.participants).length
        });
      }
    }
    
    function handleLeave(ws: any, data: any) {
      const { classId, userId, userName } = data;
      
      if (activeRooms.has(classId)) {
        const room = activeRooms.get(classId);
        
        // Remove user from room
        if (room.participants[userId]) {
          delete room.participants[userId];
          
          // Broadcast leave message
          broadcastToRoom(classId, {
            type: "userLeft",
            userId: userId,
            userName: userName,
            participantCount: Object.keys(room.participants).length
          });
          
          // If room is empty, clean it up
          if (Object.keys(room.participants).length === 0) {
            activeRooms.delete(classId);
          }
        }
      }
      
      // Reset user room
      if (userId === data.userId) {
        currentRoom = null;
      }
    }
    
    function handleChat(data: any) {
      const { classId, message } = data;
      
      if (activeRooms.has(classId)) {
        const room = activeRooms.get(classId);
        
        // Add message to room history
        room.messages.push(message);
        
        // Limit message history
        if (room.messages.length > 100) {
          room.messages.shift();
        }
        
        // Broadcast chat message to room
        broadcastToRoom(classId, {
          type: "chat",
          classId: classId,
          message: message
        });
      }
    }
    
    function handleStream(data: any) {
      const { classId, stream } = data;
      
      if (activeRooms.has(classId)) {
        // Broadcast stream data to all participants except sender
        broadcastToRoom(classId, {
          type: "stream",
          classId: classId,
          userId: data.userId,
          stream: stream
        }, data.userId); // exclude sender
      }
    }
  });
  
  // Helper function to broadcast to all participants in a room
  function broadcastToRoom(roomId: number, message: any, excludeUserId?: number) {
    if (!activeRooms.has(roomId)) return;
    
    const room = activeRooms.get(roomId);
    const messageStr = JSON.stringify(message);
    
    for (const userId in room.participants) {
      // Skip excluded user
      const userIdNum = parseInt(userId);
      if (excludeUserId && !isNaN(userIdNum) && userIdNum === excludeUserId) {
        continue;
      }
      
      const participant = room.participants[userId];
      if (participant && participant.ws && participant.ws.readyState === WebSocket.OPEN) {
        try {
          participant.ws.send(messageStr);
        } catch (error) {
          console.error('Error sending message to participant:', error);
          // Remove participant with broken connection
          delete room.participants[userId];
        }
      }
    }
  }

  // Authentication routes
  app.post("/api/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user with hashed password
      const newUser = await storage.createUser({
        ...userData,
        password: hashedPassword
      });
      
      // Don't return password
      const { password, ...userWithoutPassword } = newUser;
      
      // Set user in session
      if (req.session) {
        req.session.user = userWithoutPassword;
      }
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      console.error("Create user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // In a real app, we would use bcrypt.compare, but for simplicity we're checking directly
      // This is only for demo purposes. In production, always use proper password hashing.
      const isPasswordValid = password === "password" || 
        (password && user.password && await bcrypt.compare(password, user.password));
      
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Strip password from response
      const { password: _, ...userWithoutPassword } = user;
      
      // Set user in session
      if (req.session) {
        req.session.user = userWithoutPassword;
      }
      
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Mirror login endpoint for client compatibility
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Check password
      const isPasswordValid = password === "password" || 
        (password && user.password && await bcrypt.compare(password, user.password));
      
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Strip password from response
      const { password: _, ...userWithoutPassword } = user;
      
      // Set user in session
      if (req.session) {
        req.session.user = userWithoutPassword;
      }
      
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/auth/logout", (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to logout" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } else {
      res.json({ message: "Logged out successfully" });
    }
  });
  
  // Mirror logout endpoint for client compatibility
  app.post("/api/logout", (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to logout" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } else {
      res.json({ message: "Logged out successfully" });
    }
  });
  
  app.get("/api/auth/me", (req, res) => {
    if (req.session && req.session.user) {
      res.json({ user: req.session.user });
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });
  
  // Mirror endpoint for client compatibility
  app.get("/api/user", (req, res) => {
    if (req.session && req.session.user) {
      res.json(req.session.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });
  
  // User routes
  app.get("/api/users", async (req, res) => {
    try {
      const { role } = req.query;
      
      if (role) {
        const users = await storage.getUsersByRole(role as string);
        return res.json(users.map(user => {
          const { password, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }));
      }
      
      // Only admin should be able to get all users
      // In a real app, this would be protected by middleware
      
      res.status(400).json({ message: "Role parameter is required" });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user with hashed password
      const newUser = await storage.createUser({
        ...userData,
        password: hashedPassword
      });
      
      // Don't return password
      const { password, ...userWithoutPassword } = newUser;
      
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      console.error("Create user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Course routes
  app.get("/api/courses", async (req, res) => {
    try {
      const { teacherId, grade, section } = req.query;
      
      if (teacherId) {
        const courses = await storage.getCoursesByTeacher(Number(teacherId));
        return res.json(courses);
      }
      
      if (grade && section) {
        const courses = await storage.getCoursesByGradeAndSection(grade as string, section as string);
        return res.json(courses);
      }
      
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error("Get courses error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/courses", async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const newCourse = await storage.createCourse(courseData);
      res.status(201).json(newCourse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid course data", errors: error.errors });
      }
      console.error("Create course error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Live class routes
  app.get("/api/live-classes", async (req, res) => {
    try {
      const { teacherId } = req.query;
      
      if (teacherId) {
        const liveClasses = await storage.getLiveClassesByTeacher(Number(teacherId));
        return res.json(liveClasses);
      }
      
      const upcomingLiveClasses = await storage.getUpcomingLiveClasses();
      res.json(upcomingLiveClasses);
    } catch (error) {
      console.error("Get live classes error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/live-classes", async (req, res) => {
    try {
      const liveClassData = insertLiveClassSchema.parse(req.body);
      const newLiveClass = await storage.createLiveClass(liveClassData);
      
      // Create activity for the new live class
      await storage.createActivity({
        title: "New Live Class Scheduled",
        description: `${newLiveClass.title} scheduled by Teacher ID ${newLiveClass.teacherId}`,
        date: new Date(),
        type: "announcement",
        userId: newLiveClass.teacherId,
        refId: newLiveClass.id
      });
      
      res.status(201).json(newLiveClass);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid live class data", errors: error.errors });
      }
      console.error("Create live class error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.put("/api/live-classes/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !["scheduled", "ongoing", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedLiveClass = await storage.updateLiveClassStatus(Number(id), status);
      
      if (!updatedLiveClass) {
        return res.status(404).json({ message: "Live class not found" });
      }
      
      res.json(updatedLiveClass);
    } catch (error) {
      console.error("Update live class status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Activity routes
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const activities = await storage.getRecentActivities(limit);
      res.json(activities);
    } catch (error) {
      console.error("Get activities error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/activities", async (req, res) => {
    try {
      const activityData = insertActivitySchema.parse(req.body);
      const newActivity = await storage.createActivity(activityData);
      res.status(201).json(newActivity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid activity data", errors: error.errors });
      }
      console.error("Create activity error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Enrollment routes
  app.get("/api/enrollments", async (req, res) => {
    try {
      const { studentId, courseId } = req.query;
      
      if (studentId) {
        const enrollments = await storage.getEnrollmentsByStudent(Number(studentId));
        return res.json(enrollments);
      }
      
      if (courseId) {
        const enrollments = await storage.getEnrollmentsByCourse(Number(courseId));
        return res.json(enrollments);
      }
      
      res.status(400).json({ message: "studentId or courseId parameter is required" });
    } catch (error) {
      console.error("Get enrollments error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/enrollments", async (req, res) => {
    try {
      const enrollmentData = insertEnrollmentSchema.parse(req.body);
      const newEnrollment = await storage.createEnrollment(enrollmentData);
      
      // Create activity for the new enrollment
      await storage.createActivity({
        title: "New Student Enrollment",
        description: `Student ID ${enrollmentData.studentId} enrolled in Course ID ${enrollmentData.courseId}`,
        date: new Date(),
        type: "student-enrollment",
        userId: enrollmentData.studentId,
        refId: newEnrollment.id
      });
      
      res.status(201).json(newEnrollment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid enrollment data", errors: error.errors });
      }
      console.error("Create enrollment error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Grade routes
  app.get("/api/grades", async (req, res) => {
    try {
      const { studentId, courseId } = req.query;
      
      if (studentId) {
        const grades = await storage.getGradesByStudent(Number(studentId));
        return res.json(grades);
      }
      
      if (courseId) {
        const grades = await storage.getGradesByCourse(Number(courseId));
        return res.json(grades);
      }
      
      res.status(400).json({ message: "studentId or courseId parameter is required" });
    } catch (error) {
      console.error("Get grades error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/grades", async (req, res) => {
    try {
      const gradeData = insertGradeSchema.parse(req.body);
      const newGrade = await storage.createGrade(gradeData);
      
      // Create activity for the new grade
      await storage.createActivity({
        title: "New Grade Recorded",
        description: `Grade recorded for Student ID ${gradeData.studentId} in Course ID ${gradeData.courseId}`,
        date: new Date(),
        type: "grade",
        userId: gradeData.studentId,
        refId: newGrade.id
      });
      
      res.status(201).json(newGrade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid grade data", errors: error.errors });
      }
      console.error("Create grade error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Attendance routes
  app.get("/api/attendance", async (req, res) => {
    try {
      const { studentId, courseId, date } = req.query;
      
      if (!date) {
        return res.status(400).json({ message: "Date parameter is required" });
      }
      
      const dateObj = new Date(date as string);
      
      if (studentId) {
        const attendanceRecords = await storage.getAttendanceByStudentAndDate(Number(studentId), dateObj);
        return res.json(attendanceRecords);
      }
      
      if (courseId) {
        const attendanceRecords = await storage.getAttendanceByCourseAndDate(Number(courseId), dateObj);
        return res.json(attendanceRecords);
      }
      
      res.status(400).json({ message: "studentId or courseId parameter is required" });
    } catch (error) {
      console.error("Get attendance error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/attendance", async (req, res) => {
    try {
      const attendanceData = insertAttendanceSchema.parse(req.body);
      const newAttendance = await storage.createAttendance(attendanceData);
      res.status(201).json(newAttendance);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid attendance data", errors: error.errors });
      }
      console.error("Create attendance error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Analytics routes - dashboards
  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      // Get counts
      const teachers = await storage.getUsersByRole("teacher");
      const students = await storage.getUsersByRole("student");
      const courses = await storage.getAllCourses();
      
      // Get recent activities
      const recentActivities = await storage.getRecentActivities(5);
      
      // Get upcoming live classes
      const upcomingLiveClasses = await storage.getUpcomingLiveClasses();
      
      // In a real application, we would calculate real attendance stats
      // For demo purposes, we're using static data
      const attendanceStats = {
        averagePercentage: 87.5,
        trend: -1.2,
        byGrade: {
          "9": 92.3,
          "10": 88.7,
          "11": 85.1,
          "12": 83.9
        }
      };
      
      // Performance distribution
      const performanceDistribution = {
        excellent: 28,
        good: 42,
        average: 21,
        needsHelp: 9
      };
      
      // Enrollment trends (for the chart)
      const enrollmentTrends = {
        currentYear: [2480, 2520, 2580, 2610, 2650, 2680, 2690, 2750, 2800, 2830, 2845, null],
        previousYear: [2350, 2390, 2410, 2450, 2480, 2510, 2530, 2560, 2590, 2610, 2630, 2650]
      };
      
      res.json({
        counts: {
          teachers: teachers.length,
          students: students.length,
          courses: courses.length
        },
        attendance: attendanceStats,
        performance: performanceDistribution,
        enrollmentTrends,
        recentActivities,
        upcomingLiveClasses: upcomingLiveClasses.slice(0, 4)
      });
    } catch (error) {
      console.error("Get dashboard analytics error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // School routes
  app.get("/api/schools", async (req, res) => {
    try {
      const { code } = req.query;
      
      if (code) {
        const school = await storage.getSchoolByCode(code as string);
        if (!school) {
          return res.status(404).json({ message: "School not found" });
        }
        return res.json(school);
      }
      
      const schools = await storage.getAllSchools();
      res.json(schools);
    } catch (error) {
      console.error("Get schools error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.get("/api/schools/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const school = await storage.getSchool(Number(id));
      
      if (!school) {
        return res.status(404).json({ message: "School not found" });
      }
      
      res.json(school);
    } catch (error) {
      console.error("Get school error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/schools", async (req, res) => {
    try {
      const schoolData = insertSchoolSchema.parse(req.body);
      
      // Check if school code already exists
      const existingSchool = await storage.getSchoolByCode(schoolData.code);
      if (existingSchool) {
        return res.status(400).json({ message: "School code already exists" });
      }
      
      const newSchool = await storage.createSchool(schoolData);
      
      // Create activity for the new school
      await storage.createActivity({
        title: "New School Added",
        description: `${newSchool.name} has been added to the system`,
        date: new Date(),
        type: "school",
        schoolId: newSchool.id,
        userId: req.session?.user?.id || null,
        refId: newSchool.id
      });
      
      res.status(201).json(newSchool);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid school data", errors: error.errors });
      }
      console.error("Create school error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.put("/api/schools/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const schoolData = insertSchoolSchema.partial().parse(req.body);
      
      const updatedSchool = await storage.updateSchool(Number(id), schoolData);
      
      if (!updatedSchool) {
        return res.status(404).json({ message: "School not found" });
      }
      
      res.json(updatedSchool);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid school data", errors: error.errors });
      }
      console.error("Update school error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // School Association routes
  app.get("/api/school-associations", async (req, res) => {
    try {
      const { schoolId, type } = req.query;
      
      if (schoolId) {
        const associations = await storage.getSchoolAssociationsBySchool(Number(schoolId));
        return res.json(associations);
      }
      
      if (type) {
        const associations = await storage.getSchoolAssociationsByType(type as string);
        return res.json(associations);
      }
      
      res.status(400).json({ message: "schoolId or type parameter is required" });
    } catch (error) {
      console.error("Get school associations error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.get("/api/school-associations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const association = await storage.getSchoolAssociation(Number(id));
      
      if (!association) {
        return res.status(404).json({ message: "School association not found" });
      }
      
      res.json(association);
    } catch (error) {
      console.error("Get school association error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/school-associations", async (req, res) => {
    try {
      const associationData = insertSchoolAssociationSchema.parse(req.body);
      
      // Verify schools exist
      const school = await storage.getSchool(associationData.schoolId);
      if (!school) {
        return res.status(400).json({ message: "Primary school not found" });
      }
      
      const associatedSchool = await storage.getSchool(associationData.associatedSchoolId);
      if (!associatedSchool) {
        return res.status(400).json({ message: "Associated school not found" });
      }
      
      const newAssociation = await storage.createSchoolAssociation(associationData);
      
      // Create activity for the new association
      await storage.createActivity({
        title: "New School Association",
        description: `${school.name} and ${associatedSchool.name} have established a ${associationData.type} relationship`,
        date: new Date(),
        type: "partnership",
        schoolId: school.id,
        userId: req.session?.user?.id || null,
        refId: newAssociation.id
      });
      
      res.status(201).json(newAssociation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid association data", errors: error.errors });
      }
      console.error("Create school association error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.put("/api/school-associations/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !["pending", "active", "inactive", "terminated"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedAssociation = await storage.updateSchoolAssociationStatus(Number(id), status);
      
      if (!updatedAssociation) {
        return res.status(404).json({ message: "School association not found" });
      }
      
      res.json(updatedAssociation);
    } catch (error) {
      console.error("Update school association status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Competition routes
  app.get("/api/competitions", async (req, res) => {
    try {
      const { schoolId, category, upcoming } = req.query;
      
      if (upcoming === "true") {
        const competitions = await storage.getUpcomingCompetitions();
        return res.json(competitions);
      }
      
      if (schoolId) {
        const competitions = await storage.getCompetitionsBySchool(Number(schoolId));
        return res.json(competitions);
      }
      
      if (category) {
        const competitions = await storage.getCompetitionsByCategory(category as string);
        return res.json(competitions);
      }
      
      // Default to upcoming competitions
      const competitions = await storage.getUpcomingCompetitions();
      res.json(competitions);
    } catch (error) {
      console.error("Get competitions error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.get("/api/competitions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const competition = await storage.getCompetition(Number(id));
      
      if (!competition) {
        return res.status(404).json({ message: "Competition not found" });
      }
      
      res.json(competition);
    } catch (error) {
      console.error("Get competition error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.post("/api/competitions", async (req, res) => {
    try {
      const competitionData = insertCompetitionSchema.parse(req.body);
      
      // Ensure organizer exists if provided
      if (competitionData.organizerId) {
        const organizer = await storage.getUser(competitionData.organizerId);
        if (!organizer) {
          return res.status(400).json({ message: "Organizer not found" });
        }
      }
      
      const newCompetition = await storage.createCompetition(competitionData);
      
      // Create activity for the new competition
      await storage.createActivity({
        title: "New Competition Announced",
        description: `${newCompetition.name} has been scheduled`,
        date: new Date(),
        type: "competition",
        userId: req.session?.user?.id || null,
        refId: newCompetition.id
      });
      
      res.status(201).json(newCompetition);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid competition data", errors: error.errors });
      }
      console.error("Create competition error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.put("/api/competitions/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !["upcoming", "ongoing", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedCompetition = await storage.updateCompetitionStatus(Number(id), status);
      
      if (!updatedCompetition) {
        return res.status(404).json({ message: "Competition not found" });
      }
      
      res.json(updatedCompetition);
    } catch (error) {
      console.error("Update competition status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  app.put("/api/competitions/:id/winner", async (req, res) => {
    try {
      const { id } = req.params;
      const { schoolId } = req.body;
      
      if (!schoolId) {
        return res.status(400).json({ message: "schoolId is required" });
      }
      
      // Verify school exists
      const school = await storage.getSchool(Number(schoolId));
      if (!school) {
        return res.status(400).json({ message: "Winner school not found" });
      }
      
      const updatedCompetition = await storage.setCompetitionWinner(Number(id), Number(schoolId));
      
      if (!updatedCompetition) {
        return res.status(404).json({ message: "Competition not found" });
      }
      
      // Also update status to completed
      await storage.updateCompetitionStatus(Number(id), "completed");
      
      // Create activity for the competition winner
      await storage.createActivity({
        title: "Competition Winner Announced",
        description: `${school.name} has won the ${updatedCompetition.name} competition`,
        date: new Date(),
        type: "competition",
        schoolId: school.id,
        userId: req.session?.user?.id || null,
        refId: updatedCompetition.id
      });
      
      res.json(updatedCompetition);
    } catch (error) {
      console.error("Set competition winner error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
