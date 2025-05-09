import { 
  User, InsertUser, users, 
  Course, InsertCourse, courses,
  Enrollment, InsertEnrollment, enrollments,
  Attendance, InsertAttendance, attendance,
  LiveClass, InsertLiveClass, liveClasses,
  Grade, InsertGrade, grades,
  Activity, InsertActivity, activities,
  School, InsertSchool, schools,
  SchoolAssociation, InsertSchoolAssociation, schoolAssociations,
  Competition, InsertCompetition, competitions
} from "@shared/schema";

// Storage interface for user operations
import session from 'express-session';
import createMemoryStore from 'memorystore';

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Session store
  sessionStore: session.Store;
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  // Course operations
  getCourse(id: number): Promise<Course | undefined>;
  getCoursesByTeacher(teacherId: number): Promise<Course[]>;
  getCoursesByGradeAndSection(grade: string, section: string): Promise<Course[]>;
  getAllCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Enrollment operations
  getEnrollmentsByStudent(studentId: number): Promise<Enrollment[]>;
  getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  
  // Attendance operations
  getAttendanceByStudentAndDate(studentId: number, date: Date): Promise<Attendance[]>;
  getAttendanceByCourseAndDate(courseId: number, date: Date): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  
  // Live class operations
  getLiveClass(id: number): Promise<LiveClass | undefined>;
  getUpcomingLiveClasses(): Promise<LiveClass[]>;
  getLiveClassesByTeacher(teacherId: number): Promise<LiveClass[]>;
  createLiveClass(liveClass: InsertLiveClass): Promise<LiveClass>;
  updateLiveClassStatus(id: number, status: string): Promise<LiveClass | undefined>;
  
  // Grade operations
  getGradesByStudent(studentId: number): Promise<Grade[]>;
  getGradesByCourse(courseId: number): Promise<Grade[]>;
  createGrade(grade: InsertGrade): Promise<Grade>;
  
  // Activity operations
  getRecentActivities(limit: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // School operations
  getSchool(id: number): Promise<School | undefined>;
  getSchoolByCode(code: string): Promise<School | undefined>;
  getAllSchools(): Promise<School[]>;
  createSchool(school: InsertSchool): Promise<School>;
  updateSchool(id: number, school: Partial<InsertSchool>): Promise<School | undefined>;
  
  // School Association operations
  getSchoolAssociation(id: number): Promise<SchoolAssociation | undefined>;
  getSchoolAssociationsBySchool(schoolId: number): Promise<SchoolAssociation[]>;
  getSchoolAssociationsByType(type: string): Promise<SchoolAssociation[]>;
  createSchoolAssociation(association: InsertSchoolAssociation): Promise<SchoolAssociation>;
  updateSchoolAssociationStatus(id: number, status: string): Promise<SchoolAssociation | undefined>;
  
  // Competition operations
  getCompetition(id: number): Promise<Competition | undefined>;
  getUpcomingCompetitions(): Promise<Competition[]>;
  getCompetitionsBySchool(schoolId: number): Promise<Competition[]>;
  getCompetitionsByCategory(category: string): Promise<Competition[]>;
  createCompetition(competition: InsertCompetition): Promise<Competition>;
  updateCompetitionStatus(id: number, status: string): Promise<Competition | undefined>;
  setCompetitionWinner(id: number, schoolId: number): Promise<Competition | undefined>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private courses: Map<number, Course>;
  private enrollments: Map<number, Enrollment>;
  private attendances: Map<number, Attendance>;
  private liveClasses: Map<number, LiveClass>;
  private grades: Map<number, Grade>;
  private activities: Map<number, Activity>;
  private schools: Map<number, School>;
  private schoolAssociations: Map<number, SchoolAssociation>;
  private competitions: Map<number, Competition>;
  
  public sessionStore: session.Store;
  
  currentUserId: number;
  currentCourseId: number;
  currentEnrollmentId: number;
  currentAttendanceId: number;
  currentLiveClassId: number;
  currentGradeId: number;
  currentActivityId: number;
  currentSchoolId: number;
  currentSchoolAssociationId: number;
  currentCompetitionId: number;

  constructor() {
    this.users = new Map();
    this.courses = new Map();
    this.enrollments = new Map();
    this.attendances = new Map();
    this.liveClasses = new Map();
    this.grades = new Map();
    this.activities = new Map();
    this.schools = new Map();
    this.schoolAssociations = new Map();
    this.competitions = new Map();
    
    // Initialize session store
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
    
    this.currentUserId = 1;
    this.currentCourseId = 1;
    this.currentEnrollmentId = 1;
    this.currentAttendanceId = 1;
    this.currentLiveClassId = 1;
    this.currentGradeId = 1;
    this.currentActivityId = 1;
    this.currentSchoolId = 1;
    this.currentSchoolAssociationId = 1;
    this.currentCompetitionId = 1;
    
    // Initialize with demo data
    this.initializeData();
  }
  
  private initializeData() {
    // Create admin user
    this.createUser({
      username: "admin",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW", // "password"
      email: "admin@edumanage.com",
      firstName: "Sarah",
      lastName: "Johnson",
      role: "admin",
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=80",
      isActive: true
    });
    
    // Create teachers
    const robertChen = this.createUser({
      username: "robert.chen",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "robert.chen@edumanage.com",
      firstName: "Robert",
      lastName: "Chen",
      role: "teacher",
      profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    const emilyParker = this.createUser({
      username: "emily.parker",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "emily.parker@edumanage.com",
      firstName: "Emily",
      lastName: "Parker",
      role: "teacher",
      profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    const davidWilson = this.createUser({
      username: "david.wilson",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "david.wilson@edumanage.com",
      firstName: "David",
      lastName: "Wilson",
      role: "teacher",
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    // Create school admin users
    const jamesThompson = this.createUser({
      username: "james.thompson",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "james.thompson@emerald.edu",
      firstName: "James",
      lastName: "Thompson",
      role: "school-admin",
      profileImage: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    const amandaLee = this.createUser({
      username: "amanda.lee",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "amanda.lee@riverdale.edu",
      firstName: "Amanda",
      lastName: "Lee",
      role: "school-admin",
      profileImage: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    // Create courses
    const mathCourse = this.createCourse({
      name: "Advanced Mathematics",
      code: "MATH12",
      description: "Advanced calculus and mathematics for senior students",
      gradeLevel: "11",
      section: "A",
      teacherId: robertChen.id
    });
    
    const historyCourse = this.createCourse({
      name: "World History",
      code: "HIST09",
      description: "Comprehensive world history for freshman students",
      gradeLevel: "9",
      section: "B",
      teacherId: emilyParker.id
    });
    
    const physicsCourse = this.createCourse({
      name: "Physics Lab",
      code: "PHYS12",
      description: "Advanced physics laboratory experiments",
      gradeLevel: "12",
      section: "A",
      teacherId: davidWilson.id
    });
    
    // Create students
    const michaelBrown = this.createUser({
      username: "michael.brown",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "michael.brown@student.edumanage.com",
      firstName: "Michael",
      lastName: "Brown",
      role: "student",
      profileImage: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    const emmaRodriguez = this.createUser({
      username: "emma.rodriguez",
      password: "$2a$10$kLJrGQ.fCNVV3HNPTIlR3ekbXBdVFxVE8a/wh5LGjhvf7.97MKqmW",
      email: "emma.rodriguez@student.edumanage.com",
      firstName: "Emma",
      lastName: "Rodriguez",
      role: "student",
      profileImage: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      isActive: true
    });
    
    // Create schools
    const emeraldPrep = this.createSchool({
      name: "Emerald Preparatory Academy",
      code: "EMERALD-PREP",
      address: "123 Education Blvd, Boston, MA 02108",
      phone: "+1 (617) 555-1234",
      email: "info@emerald.edu",
      website: "https://www.emeraldprep.edu",
      type: "high",
      established: new Date("1985-09-01"),
      principalName: "Dr. James Thompson",
      adminId: jamesThompson.id,
      logo: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      accreditation: "NEASC",
      studentCount: 850,
      facultyCount: 62,
      isActive: true
    });
    
    const riverdaleStem = this.createSchool({
      name: "Riverdale STEM Academy",
      code: "RIVERDALE-STEM",
      address: "456 Technology Drive, Cambridge, MA 02139",
      phone: "+1 (617) 555-7890",
      email: "info@riverdale.edu",
      website: "https://www.riverdale-stem.edu",
      type: "high",
      established: new Date("1992-08-15"),
      principalName: "Dr. Amanda Lee",
      adminId: amandaLee.id,
      logo: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      accreditation: "NEASC",
      studentCount: 620,
      facultyCount: 48,
      isActive: true
    });
    
    const oakwoodSchool = this.createSchool({
      name: "Oakwood International School",
      code: "OAKWOOD-INTL",
      address: "789 Global Avenue, Newton, MA 02458",
      phone: "+1 (617) 555-4321",
      email: "info@oakwood.edu",
      website: "https://www.oakwood-international.edu",
      type: "high",
      established: new Date("1978-07-20"),
      principalName: "Dr. Robert Martinez",
      adminId: null,
      logo: "https://images.unsplash.com/photo-1578887119567-e7e9c7ba6c7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
      accreditation: "IB, NEASC",
      studentCount: 740,
      facultyCount: 55,
      isActive: true
    });
    
    // Create school associations
    this.createSchoolAssociation({
      schoolId: emeraldPrep.id,
      associatedSchoolId: riverdaleStem.id,
      type: "partnership",
      description: "Academic exchange and joint STEM programs",
      startDate: new Date("2020-09-01"),
      endDate: new Date("2025-08-31"),
      status: "active",
      termsDocument: "https://example.com/partnership-terms/emerald-riverdale",
      pointOfContactName: "Dr. Emily Chen",
      pointOfContactEmail: "emily.chen@emerald.edu"
    });
    
    this.createSchoolAssociation({
      schoolId: emeraldPrep.id,
      associatedSchoolId: oakwoodSchool.id,
      type: "collaboration",
      description: "International student exchange program",
      startDate: new Date("2021-01-15"),
      endDate: new Date("2024-12-31"),
      status: "active",
      termsDocument: "https://example.com/collaboration-terms/emerald-oakwood",
      pointOfContactName: "Dr. Michael Roberts",
      pointOfContactEmail: "michael.roberts@emerald.edu"
    });
    
    this.createSchoolAssociation({
      schoolId: riverdaleStem.id,
      associatedSchoolId: oakwoodSchool.id,
      type: "competition",
      description: "Annual STEM Innovation Challenge",
      startDate: new Date("2022-03-01"),
      endDate: new Date("2027-03-01"),
      status: "active",
      termsDocument: "https://example.com/competition-terms/riverdale-oakwood",
      pointOfContactName: "Dr. Sarah Johnson",
      pointOfContactEmail: "sarah.johnson@riverdale.edu"
    });
    
    // Create competitions
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    
    this.createCompetition({
      title: "Regional Science Fair",
      description: "Annual science competition showcasing student research projects across various disciplines",
      date: nextMonth,
      location: "Riverdale STEM Academy Auditorium",
      category: "science",
      hostSchoolId: riverdaleStem.id,
      participantSchoolIds: [emeraldPrep.id, oakwoodSchool.id],
      registrationDeadline: new Date(nextMonth.getTime() - 14 * 24 * 60 * 60 * 1000),
      status: "upcoming",
      maxParticipantsPerSchool: 10,
      eligibilityCriteria: "High school students grades 9-12",
      prizeDetails: "First Place: $1000 scholarship, Second Place: $500 scholarship, Third Place: $250 scholarship",
      contactEmail: "sciencefair@riverdale.edu"
    });
    
    const twoMonthsLater = new Date(now);
    twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2);
    
    this.createCompetition({
      title: "Math Olympiad",
      description: "Challenging mathematics competition testing problem-solving and analytical skills",
      date: twoMonthsLater,
      location: "Emerald Preparatory Academy Math Center",
      category: "mathematics",
      hostSchoolId: emeraldPrep.id,
      participantSchoolIds: [riverdaleStem.id, oakwoodSchool.id],
      registrationDeadline: new Date(twoMonthsLater.getTime() - 21 * 24 * 60 * 60 * 1000),
      status: "upcoming",
      maxParticipantsPerSchool: 8,
      eligibilityCriteria: "High school students grades 10-12 with advanced math standing",
      prizeDetails: "Gold Medal: $800 scholarship, Silver Medal: $400 scholarship, Bronze Medal: $200 scholarship",
      contactEmail: "matholympiad@emerald.edu"
    });
    
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    this.createCompetition({
      title: "International Debate Tournament",
      description: "Debate competition focused on global issues and international relations",
      date: lastMonth,
      location: "Oakwood International School Conference Center",
      category: "humanities",
      hostSchoolId: oakwoodSchool.id,
      participantSchoolIds: [emeraldPrep.id, riverdaleStem.id],
      registrationDeadline: new Date(lastMonth.getTime() - 14 * 24 * 60 * 60 * 1000),
      status: "completed",
      maxParticipantsPerSchool: 6,
      eligibilityCriteria: "High school students grades 9-12 with debate team experience",
      prizeDetails: "Champion Team: $1200 scholarship, Runner-up Team: $600 scholarship",
      contactEmail: "debate@oakwood.edu",
      winnerSchoolId: riverdaleStem.id
    });
    
    // Create live classes
    const thirtyMinutesLater = new Date(now.getTime() + 60 * 60 * 1000);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowEnd = new Date(tomorrow.getTime() + 60 * 60 * 1000);
    
    this.createLiveClass({
      title: "Advanced Mathematics - Calculus",
      courseId: mathCourse.id,
      teacherId: robertChen.id,
      startTime: now,
      endTime: thirtyMinutesLater,
      description: "We'll be covering the application of derivatives in real-world problems today.",
      status: "scheduled"
    });
    
    this.createLiveClass({
      title: "World History - Ancient Civilizations",
      courseId: historyCourse.id,
      teacherId: emilyParker.id,
      startTime: new Date(now.getTime() + 3 * 60 * 60 * 1000),
      endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000),
      description: "Exploring the rise and fall of ancient civilizations",
      status: "scheduled"
    });
    
    this.createLiveClass({
      title: "Physics Lab - Forces and Motion",
      courseId: physicsCourse.id,
      teacherId: davidWilson.id,
      startTime: tomorrow,
      endTime: tomorrowEnd,
      description: "Hands-on experiments with forces and motion",
      status: "pending"
    });
    
    // Create activities
    this.createActivity({
      title: "New student enrolled",
      description: "New student James Wilson enrolled in Grade 8",
      date: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      type: "student-enrollment",
      userId: null,
      refId: null
    });
    
    this.createActivity({
      title: "Mid-term examination",
      description: "Mid-term examination schedule published for Grade 9-12",
      date: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      type: "exam",
      userId: null,
      refId: null
    });
    
    this.createActivity({
      title: "Parent-Teacher Meeting",
      description: "Parent-Teacher Meeting scheduled for November 15, 2023",
      date: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      type: "event",
      userId: null,
      refId: null
    });
    
    this.createActivity({
      title: "Annual Day",
      description: "Annual Day preparations started for December event",
      date: new Date(now.getTime() - 48 * 60 * 60 * 1000),
      type: "event",
      userId: null,
      refId: null
    });
    
    this.createActivity({
      title: "New Science Curriculum",
      description: "New Science Curriculum approved for next academic year",
      date: new Date(now.getTime() - 72 * 60 * 60 * 1000),
      type: "announcement",
      userId: null,
      refId: null
    });
    
    // Create school association activity
    this.createActivity({
      title: "New School Partnership",
      description: "Emerald Prep and Riverdale STEM Academy have established a new partnership",
      date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      type: "partnership",
      userId: null,
      refId: emeraldPrep.id,
      schoolId: emeraldPrep.id
    });
    
    // Create competition activity
    this.createActivity({
      title: "Math Olympiad Registration Open",
      description: "Registration is now open for the upcoming Math Olympiad competition",
      date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      type: "competition",
      userId: null,
      refId: 2, // Math Olympiad competition ID
      schoolId: emeraldPrep.id
    });
    
    // Create student enrollments
    this.createEnrollment({
      studentId: michaelBrown.id,
      courseId: mathCourse.id,
      enrollmentDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    });
    
    this.createEnrollment({
      studentId: emmaRodriguez.id,
      courseId: historyCourse.id,
      enrollmentDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    });
    
    // Create grades
    this.createGrade({
      studentId: michaelBrown.id,
      courseId: mathCourse.id,
      assessmentTitle: "Mid-term Exam",
      score: 92,
      maxScore: 100,
      date: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000)
    });
    
    this.createGrade({
      studentId: emmaRodriguez.id,
      courseId: historyCourse.id,
      assessmentTitle: "Mid-term Exam",
      score: 88,
      maxScore: 100,
      date: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000)
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(
      (user) => user.role === role
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Course operations
  async getCourse(id: number): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesByTeacher(teacherId: number): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(
      (course) => course.teacherId === teacherId
    );
  }

  async getCoursesByGradeAndSection(grade: string, section: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(
      (course) => course.gradeLevel === grade && course.section === section
    );
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = this.currentCourseId++;
    const course: Course = { ...insertCourse, id };
    this.courses.set(id, course);
    return course;
  }

  // Enrollment operations
  async getEnrollmentsByStudent(studentId: number): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter(
      (enrollment) => enrollment.studentId === studentId
    );
  }

  async getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter(
      (enrollment) => enrollment.courseId === courseId
    );
  }

  async createEnrollment(insertEnrollment: InsertEnrollment): Promise<Enrollment> {
    const id = this.currentEnrollmentId++;
    const enrollment: Enrollment = { ...insertEnrollment, id };
    this.enrollments.set(id, enrollment);
    return enrollment;
  }

  // Attendance operations
  async getAttendanceByStudentAndDate(studentId: number, date: Date): Promise<Attendance[]> {
    const dateString = date.toISOString().split('T')[0];
    return Array.from(this.attendances.values()).filter(
      (attendance) => {
        const attendanceDateString = new Date(attendance.date).toISOString().split('T')[0];
        return attendance.studentId === studentId && attendanceDateString === dateString;
      }
    );
  }

  async getAttendanceByCourseAndDate(courseId: number, date: Date): Promise<Attendance[]> {
    const dateString = date.toISOString().split('T')[0];
    return Array.from(this.attendances.values()).filter(
      (attendance) => {
        const attendanceDateString = new Date(attendance.date).toISOString().split('T')[0];
        return attendance.courseId === courseId && attendanceDateString === dateString;
      }
    );
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const id = this.currentAttendanceId++;
    const attendance: Attendance = { ...insertAttendance, id };
    this.attendances.set(id, attendance);
    return attendance;
  }

  // Live class operations
  async getLiveClass(id: number): Promise<LiveClass | undefined> {
    return this.liveClasses.get(id);
  }

  async getUpcomingLiveClasses(): Promise<LiveClass[]> {
    const now = new Date();
    return Array.from(this.liveClasses.values())
      .filter(liveClass => new Date(liveClass.startTime) > now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  async getLiveClassesByTeacher(teacherId: number): Promise<LiveClass[]> {
    return Array.from(this.liveClasses.values()).filter(
      (liveClass) => liveClass.teacherId === teacherId
    );
  }

  async createLiveClass(insertLiveClass: InsertLiveClass): Promise<LiveClass> {
    const id = this.currentLiveClassId++;
    const liveClass: LiveClass = { ...insertLiveClass, id };
    this.liveClasses.set(id, liveClass);
    return liveClass;
  }

  async updateLiveClassStatus(id: number, status: string): Promise<LiveClass | undefined> {
    const liveClass = this.liveClasses.get(id);
    if (liveClass) {
      const updatedLiveClass = { ...liveClass, status };
      this.liveClasses.set(id, updatedLiveClass);
      return updatedLiveClass;
    }
    return undefined;
  }

  // Grade operations
  async getGradesByStudent(studentId: number): Promise<Grade[]> {
    return Array.from(this.grades.values()).filter(
      (grade) => grade.studentId === studentId
    );
  }

  async getGradesByCourse(courseId: number): Promise<Grade[]> {
    return Array.from(this.grades.values()).filter(
      (grade) => grade.courseId === courseId
    );
  }

  async createGrade(insertGrade: InsertGrade): Promise<Grade> {
    const id = this.currentGradeId++;
    const grade: Grade = { ...insertGrade, id };
    this.grades.set(id, grade);
    return grade;
  }

  // Activity operations
  async getRecentActivities(limit: number): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentActivityId++;
    const activity: Activity = { ...insertActivity, id };
    this.activities.set(id, activity);
    return activity;
  }
  
  // School operations
  async getSchool(id: number): Promise<School | undefined> {
    return this.schools.get(id);
  }

  async getSchoolByCode(code: string): Promise<School | undefined> {
    return Array.from(this.schools.values()).find(
      (school) => school.code === code
    );
  }

  async getAllSchools(): Promise<School[]> {
    return Array.from(this.schools.values());
  }

  async createSchool(insertSchool: InsertSchool): Promise<School> {
    const id = this.currentSchoolId++;
    const school: School = { ...insertSchool, id };
    this.schools.set(id, school);
    return school;
  }

  async updateSchool(id: number, schoolUpdate: Partial<InsertSchool>): Promise<School | undefined> {
    const school = this.schools.get(id);
    if (!school) return undefined;
    
    const updatedSchool: School = { ...school, ...schoolUpdate };
    this.schools.set(id, updatedSchool);
    return updatedSchool;
  }
  
  // School Association operations
  async getSchoolAssociation(id: number): Promise<SchoolAssociation | undefined> {
    return this.schoolAssociations.get(id);
  }

  async getSchoolAssociationsBySchool(schoolId: number): Promise<SchoolAssociation[]> {
    return Array.from(this.schoolAssociations.values()).filter(
      (assoc) => assoc.schoolId === schoolId || assoc.associatedSchoolId === schoolId
    );
  }

  async getSchoolAssociationsByType(type: string): Promise<SchoolAssociation[]> {
    return Array.from(this.schoolAssociations.values()).filter(
      (assoc) => assoc.type === type
    );
  }

  async createSchoolAssociation(insertAssociation: InsertSchoolAssociation): Promise<SchoolAssociation> {
    const id = this.currentSchoolAssociationId++;
    const association: SchoolAssociation = { ...insertAssociation, id };
    this.schoolAssociations.set(id, association);
    return association;
  }

  async updateSchoolAssociationStatus(id: number, status: string): Promise<SchoolAssociation | undefined> {
    const association = this.schoolAssociations.get(id);
    if (!association) return undefined;
    
    const updatedAssociation: SchoolAssociation = { ...association, status };
    this.schoolAssociations.set(id, updatedAssociation);
    return updatedAssociation;
  }
  
  // Competition operations
  async getCompetition(id: number): Promise<Competition | undefined> {
    return this.competitions.get(id);
  }

  async getUpcomingCompetitions(): Promise<Competition[]> {
    const now = new Date();
    return Array.from(this.competitions.values()).filter(
      (comp) => new Date(comp.date) > now
    );
  }

  async getCompetitionsBySchool(schoolId: number): Promise<Competition[]> {
    return Array.from(this.competitions.values()).filter(
      (comp) => comp.hostSchoolId === schoolId || 
                (comp.participantSchoolIds && comp.participantSchoolIds.includes(schoolId))
    );
  }

  async getCompetitionsByCategory(category: string): Promise<Competition[]> {
    return Array.from(this.competitions.values()).filter(
      (comp) => comp.category === category
    );
  }

  async createCompetition(insertCompetition: InsertCompetition): Promise<Competition> {
    const id = this.currentCompetitionId++;
    const competition: Competition = { ...insertCompetition, id };
    this.competitions.set(id, competition);
    return competition;
  }

  async updateCompetitionStatus(id: number, status: string): Promise<Competition | undefined> {
    const competition = this.competitions.get(id);
    if (!competition) return undefined;
    
    const updatedCompetition: Competition = { ...competition, status };
    this.competitions.set(id, updatedCompetition);
    return updatedCompetition;
  }

  async setCompetitionWinner(id: number, schoolId: number): Promise<Competition | undefined> {
    const competition = this.competitions.get(id);
    if (!competition) return undefined;
    
    const updatedCompetition: Competition = { ...competition, winnerSchoolId: schoolId };
    this.competitions.set(id, updatedCompetition);
    return updatedCompetition;
  }
}

export const storage = new MemStorage();
