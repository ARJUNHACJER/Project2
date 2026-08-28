import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProfileCompletionRoute } from "@/components/auth/ProfileCompletionRoute";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import CampusPage from "@/pages/CampusPage";
import OpportunityDetailPage from "@/pages/OpportunityDetailPage";
import EventDetailPage from "@/pages/EventDetailPage";
import Opportunities from "@/pages/Opportunities";
import CareerListPage from "@/pages/CareerListPage";
import CareerDetailPage from "@/pages/CareerDetailPage";
import ProjectsListPage from "@/pages/ProjectsListPage";
import ProjectDetailPage from "@/pages/ProjectDetailPage";
import BenefitsPage from "@/pages/BenefitsPage";
import ResourcesPage from "@/pages/ResourcesPage";
import ToolkitPage from "@/pages/ToolkitPage";
import SavedPage from "@/pages/SavedPage";
import ProfilePage from "@/pages/ProfilePage";
import SearchPage from "@/pages/SearchPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminContentPage from "@/pages/admin/AdminContentPage";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/career" element={<CareerListPage />} />
            <Route path="/career/:slug" element={<CareerDetailPage />} />
            <Route path="/projects" element={<ProjectsListPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/benefits" element={<BenefitsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/toolkit" element={<ToolkitPage />} />
            <Route path="/campus" element={<CampusPage />} />
            <Route path="/events" element={<Navigate to="/campus" replace />} />
            <Route path="/campus/events/:id" element={<EventDetailPage />} />
            <Route path="/explore" element={<Navigate to="/career" replace />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<ProfileCompletionRoute mode="onboarding" />}>
                <Route path="/onboarding" element={<Onboarding />} />
              </Route>

              <Route element={<ProfileCompletionRoute mode="require-complete" />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/:entityKey" element={<AdminContentPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
