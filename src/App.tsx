import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { TooltipProvider } from "@/components/ui/tooltip";
import PageWrapper from "./components/PageWrapper";

// Content pages
import SmartAttendance from "./pages/SmartAttendance";
import SecuritySystems from "./pages/SecuritySystems";
import HealthcareIntegration from "./pages/HealthcareIntegration";
import EducationalSolutions from "./pages/EducationalSolutions";
import CorporateAccess from "./pages/CorporateAccess";
import AboutUs from "./pages/AboutUs";
import OurTeam from "./pages/OurTeam";
import Careers from "./pages/Careers";
import PressMedia from "./pages/PressMedia";
import Blog from "./pages/Blog";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import CookiePolicy from "./pages/CookiePolicy";
import { useLocation } from "react-router-dom";
import { MAILNITIO_URL, SCHOOL_URL, STUDYBRIDGE_URL } from "@/lib/products";

/** Sends /<prefix>/rest?query#hash to <host>/rest?query#hash. */
const ExternalRedirect = ({ host, prefix }: { host: string; prefix: RegExp }) => {
  const { pathname, search, hash } = useLocation();
  if (typeof window !== "undefined") {
    const suffix = pathname.replace(prefix, "") || "/";
    window.location.replace(`${host}${suffix}${search}${hash}`);
  }
  return null;
};

const SchoolRedirect = () => <ExternalRedirect host={SCHOOL_URL} prefix={/^\/(schools?|msse)/} />;
const MailnitioRedirect = () => <ExternalRedirect host={MAILNITIO_URL} prefix={/^\/mailnitio/} />;
const StudyBridgeRedirect = () => <ExternalRedirect host={STUDYBRIDGE_URL} prefix={/^\/studybridge/} />;

// The admin console is code-split: marketing visitors never download it.
const AdminApp = lazy(() => import("./admin/AdminApp"));
// First-run setup for the first super admin (closes itself once one exists).
const AdminRegisterPage = lazy(() => import("./admin/pages/AdminRegisterPage"));
// The single sign-in page (replaced /admin/login).
const AuthPage = lazy(() => import("./admin/AuthPage"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
        <TooltipProvider>
          <PageWrapper>
            <Toaster />
            <Sonner />
            <Routes>
              <Route path="/" element={<Index />} />
              
              {/* Content Pages */}
              <Route path="/smart-attendance" element={<SmartAttendance />} />
              <Route path="/security-systems" element={<SecuritySystems />} />
              <Route path="/healthcare-integration" element={<HealthcareIntegration />} />
              <Route path="/educational-solutions" element={<EducationalSolutions />} />
              <Route path="/corporate-access" element={<CorporateAccess />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/team" element={<OurTeam />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/press" element={<PressMedia />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />

              {/* Products that live on their own domains */}
              <Route path="/school" element={<SchoolRedirect />} />
              <Route path="/school/*" element={<SchoolRedirect />} />
              <Route path="/schools" element={<SchoolRedirect />} />
              <Route path="/schools/*" element={<SchoolRedirect />} />
              <Route path="/msse" element={<SchoolRedirect />} />
              <Route path="/msse/*" element={<SchoolRedirect />} />
              <Route path="/mailnitio" element={<MailnitioRedirect />} />
              <Route path="/mailnitio/*" element={<MailnitioRedirect />} />
              <Route path="/studybridge" element={<StudyBridgeRedirect />} />
              <Route path="/studybridge/*" element={<StudyBridgeRedirect />} />

              
              <Route
                path="/auth"
                element={
                  <Suspense fallback={<div className="min-h-screen bg-navy-deeper" />}>
                    <AuthPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin-register"
                element={
                  <Suspense fallback={<div className="min-h-screen bg-navy-deeper" />}>
                    <AdminRegisterPage />
                  </Suspense>
                }
              />
              {/* Global admin console (Mispar staff only; guarded inside AdminApp) */}
              <Route
                path="/admin/*"
                element={
                  <Suspense fallback={<div className="min-h-screen bg-navy-deeper" />}>
                    <AdminApp />
                  </Suspense>
                }
              />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageWrapper>
        </TooltipProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
