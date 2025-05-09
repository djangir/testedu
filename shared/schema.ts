import { pgTable, text, serial, integer, boolean, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define role enum
export const roleEnum = pgEnum('role', ['admin', 'teacher', 'student', 'parent', 'school-admin']);
export const schoolTypeEnum = pgEnum('school_type', ['primary', 'middle', 'high', 'college', 'university', 'coaching']);
export const associationType = pgEnum('association_type', ['partnership', 'affiliation', 'branch', 'collaboration', 'competition']);

// User table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: roleEnum("role").notNull(),
  profileImage: text("profile_image"),
  isActive: boolean("is_active").default(true).notNull(),
});

// Course table
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  gradeLevel: text("grade_level").notNull(),
  section: text("section").notNull(),
  teacherId: integer("teacher_id").references(() => users.id),
});

// Student enrollment
export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  enrollmentDate: timestamp("enrollment_date").defaultNow().notNull(),
});

// Attendance
export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  date: date("date").notNull(),
  status: text("status").notNull(), // present, absent, tardy
});

// Live class sessions
export const liveClasses = pgTable("live_classes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  teacherId: integer("teacher_id").notNull().references(() => users.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  description: text("description"),
  status: text("status").default("scheduled").notNull(), // scheduled, ongoing, completed, cancelled
});

// Grades/marks
export const grades = pgTable("grades", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  assessmentTitle: text("assessment_title").notNull(),
  score: integer("score").notNull(),
  maxScore: integer("max_score").notNull(),
  date: date("date").notNull(),
});

// Schools
export const schools = pgTable("schools", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  type: schoolTypeEnum("type").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  country: text("country").notNull(),
  zipCode: text("zip_code").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  website: text("website"),
  establishedYear: integer("established_year"),
  logo: text("logo"),
  adminId: integer("admin_id").references(() => users.id),
  isActive: boolean("is_active").default(true).notNull(),
});

// School Associations (partnerships, competitions, etc.)
export const schoolAssociations = pgTable("school_associations", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schools.id),
  associatedSchoolId: integer("associated_school_id").notNull().references(() => schools.id),
  type: associationType("type").notNull(),
  name: text("name").notNull(), // Name of the partnership or competition
  description: text("description").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  status: text("status").default("active").notNull(), // active, completed, cancelled
  createdBy: integer("created_by").references(() => users.id),
});

// Competitions
export const competitions = pgTable("competitions", {
  id: serial("id").primaryKey(),
  associationId: integer("association_id").references(() => schoolAssociations.id),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // academic, sports, cultural, etc.
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  registrationDeadline: timestamp("registration_deadline").notNull(),
  location: text("location").notNull(),
  maxParticipants: integer("max_participants"),
  status: text("status").default("upcoming").notNull(), // upcoming, ongoing, completed, cancelled
  winnerSchoolId: integer("winner_school_id").references(() => schools.id),
  organizerId: integer("organizer_id").references(() => users.id),
});

// Activities
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  type: text("type").notNull(), // student-enrollment, exam, event, announcement, competition
  userId: integer("user_id").references(() => users.id),
  refId: integer("ref_id"), // Reference ID for the related entity (student ID, exam ID, etc.)
  schoolId: integer("school_id").references(() => schools.id),
});

// Define schemas for data insertion
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true });
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export const insertLiveClassSchema = createInsertSchema(liveClasses).omit({ id: true });
export const insertGradeSchema = createInsertSchema(grades).omit({ id: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true });
export const insertSchoolSchema = createInsertSchema(schools).omit({ id: true });
export const insertSchoolAssociationSchema = createInsertSchema(schoolAssociations).omit({ id: true });
export const insertCompetitionSchema = createInsertSchema(competitions).omit({ id: true });

// Define types for insertion and selection
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;

export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Enrollment = typeof enrollments.$inferSelect;

export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendance.$inferSelect;

export type InsertLiveClass = z.infer<typeof insertLiveClassSchema>;
export type LiveClass = typeof liveClasses.$inferSelect;

export type InsertGrade = z.infer<typeof insertGradeSchema>;
export type Grade = typeof grades.$inferSelect;

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export type InsertSchool = z.infer<typeof insertSchoolSchema>;
export type School = typeof schools.$inferSelect;

export type InsertSchoolAssociation = z.infer<typeof insertSchoolAssociationSchema>;
export type SchoolAssociation = typeof schoolAssociations.$inferSelect;

export type InsertCompetition = z.infer<typeof insertCompetitionSchema>;
export type Competition = typeof competitions.$inferSelect;
