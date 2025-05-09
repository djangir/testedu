import React from "react";
import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MainLayout from "@/components/layout/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import Faculty from "@/pages/Faculty";
import Courses from "@/pages/Courses";
import Analytics from "@/pages/Analytics";
import LiveClasses from "@/pages/LiveClasses";
import Timetable from "@/pages/Timetable";
import Attendance from "@/pages/Attendance";
import Examination from "@/pages/Examination";
import Finance from "@/pages/Finance";
import NotFound from "@/pages/not-found";
import Settings from "@/pages/Settings";
import AuthPage from "@/pages/auth-page";
import HomePage from "@/pages/home-page";
import { AuthProvider } from "@/hooks/use-auth.jsx";
import { ProtectedRoute } from "@/lib/protected-route.jsx";

function Router() {
  return (
    <Switch>
      {/* Public route for authentication */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes */}
      <ProtectedRoute path="/" component={HomePage} />
      
      <ProtectedRoute path="/dashboard" component={() => (
        <MainLayout>
          <Dashboard />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/students" component={() => (
        <MainLayout>
          <Students />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/faculty" component={() => (
        <MainLayout>
          <Faculty />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/courses" component={() => (
        <MainLayout>
          <Courses />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/analytics" component={() => (
        <MainLayout>
          <Analytics />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/live-classes" component={() => (
        <MainLayout>
          <LiveClasses />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/timetable" component={() => (
        <MainLayout>
          <Timetable />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/attendance" component={() => (
        <MainLayout>
          <Attendance />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/examination" component={() => (
        <MainLayout>
          <Examination />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/finance" component={() => (
        <MainLayout>
          <Finance />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/settings" component={() => (
        <MainLayout>
          <Settings />
        </MainLayout>
      )} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </AuthProvider>
  );
}

export default App;