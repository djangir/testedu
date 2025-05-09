import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import MainLayout from "@/components/layout/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students.jsx";
import Faculty from "@/pages/Faculty";
import Courses from "@/pages/Courses";
import Analytics from "@/pages/Analytics";
import LiveClasses from "@/pages/LiveClasses";
import Timetable from "@/pages/Timetable";
import Attendance from "@/pages/Attendance";
import Examination from "@/pages/Examination";
import Finance from "@/pages/Finance";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "./hooks/use-auth";
import Settings from "./pages/Settings.jsx";
import Login from "./pages/Login";

// Import new pages
import Schools from "@/pages/Schools";
import SchoolAssociations from "@/pages/SchoolAssociations";
import Competitions from "@/pages/Competitions";

// Import the ProtectedRoute component
import { ProtectedRoute } from "./lib/protected-route";
import AuthPage from "./pages/auth-page";

// Wrap components with MainLayout
const DashboardPage = () => (
  <MainLayout>
    <Dashboard />
  </MainLayout>
);

const StudentsPage = () => (
  <MainLayout>
    <Students />
  </MainLayout>
);

const FacultyPage = () => (
  <MainLayout>
    <Faculty />
  </MainLayout>
);

const CoursesPage = () => (
  <MainLayout>
    <Courses />
  </MainLayout>
);

const AnalyticsPage = () => (
  <MainLayout>
    <Analytics />
  </MainLayout>
);

const LiveClassesPage = () => (
  <MainLayout>
    <LiveClasses />
  </MainLayout>
);

const TimetablePage = () => (
  <MainLayout>
    <Timetable />
  </MainLayout>
);

const AttendancePage = () => (
  <MainLayout>
    <Attendance />
  </MainLayout>
);

const ExaminationPage = () => (
  <MainLayout>
    <Examination />
  </MainLayout>
);

const FinancePage = () => (
  <MainLayout>
    <Finance />
  </MainLayout>
);

const SettingsPage = () => (
  <MainLayout>
    <Settings />
  </MainLayout>
);

// Wrap new components with MainLayout
const SchoolsPage = () => (
  <MainLayout>
    <Schools />
  </MainLayout>
);

const SchoolAssociationsPage = () => (
  <MainLayout>
    <SchoolAssociations />
  </MainLayout>
);

const CompetitionsPage = () => (
  <MainLayout>
    <Competitions />
  </MainLayout>
);

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes using our ProtectedRoute component */}
      <ProtectedRoute path="/" component={DashboardPage} />
      <ProtectedRoute path="/students" component={StudentsPage} />
      <ProtectedRoute path="/faculty" component={FacultyPage} />
      <ProtectedRoute path="/courses" component={CoursesPage} />
      <ProtectedRoute path="/analytics" component={AnalyticsPage} />
      <ProtectedRoute path="/live-classes" component={LiveClassesPage} />
      <ProtectedRoute path="/timetable" component={TimetablePage} />
      <ProtectedRoute path="/attendance" component={AttendancePage} />
      <ProtectedRoute path="/examination" component={ExaminationPage} />
      <ProtectedRoute path="/finance" component={FinancePage} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      
      {/* New routes for Schools, Associations, and Competitions */}
      <ProtectedRoute path="/schools" component={SchoolsPage} />
      <ProtectedRoute path="/school-associations" component={SchoolAssociationsPage} />
      <ProtectedRoute path="/competitions" component={CompetitionsPage} />
      
      {/* Redirect /login to /auth */}
      <Route path="/login">
        <Redirect to="/auth" />
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
