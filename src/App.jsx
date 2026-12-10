import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';

// Public
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import PageLoader from './components/PageLoader';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Lands from './pages/Lands';
import LandDetail from './pages/LandDetail';

// Admin
import { AuthProvider } from './admin/context/AuthContext';
import { useAuth } from './admin/context/AuthContext';
import { DataProvider } from './admin/context/DataContext';
import { useData } from './admin/context/DataContext';
import ProtectedRoute from './admin/components/ProtectedRoute';
import AdminLayout from './admin/components/AdminLayout';
import AdminLogin from './admin/pages/Login';
import Dashboard from './admin/pages/Dashboard';
import AdminProjects from './admin/pages/Projects';
import AdminEnquiries from './admin/pages/Enquiries';
import AdminLands from './admin/pages/Lands';
import AdminBlogs from './admin/pages/Blogs';
import AdminTestimonials from './admin/pages/Testimonials';
import AdminSettings from './admin/pages/Settings';
import AdminHomeBanner from './admin/pages/HomeBanner';
import AdminContact from './admin/pages/Contact';
import AdminAboutPage from './admin/pages/AboutPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <ScrollToTop />
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/about"    element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/blog"     element={<Blog />} />
          <Route path="/contact"  element={<Contact />} />
          <Route path="/lands" element={<Lands />} />
          <Route path="/lands/:id" element={<LandDetail />} />
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center text-center px-6 pt-20">
              <div>
                <p className="font-heading text-8xl font-black gold-text mb-4">404</p>
                <h2 className="font-heading text-3xl font-bold text-white mb-4">Page Not Found</h2>
                <p className="text-white/60 mb-8">The page you're looking for doesn't exist.</p>
                <a href="/" className="btn-gold">Go Back Home</a>
              </div>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route path="*" element={
        <ProtectedRoute>
          <AdminLayout>
            <Routes>
              <Route path="dashboard"    element={<Dashboard />} />
              <Route path="home-banner"  element={<AdminHomeBanner />} />
              <Route path="about-page"   element={<AdminAboutPage />} />
              <Route path="contact-page" element={<AdminContact />} />
              <Route path="projects"     element={<AdminProjects />} />
              <Route path="enquiries"    element={<AdminEnquiries />} />
              <Route path="lands"        element={<AdminLands />} />
              <Route path="blogs"        element={<AdminBlogs />} />
              <Route path="testimonials" element={<AdminTestimonials />} />
              <Route path="settings"     element={<AdminSettings />} />
              <Route path="*"            element={<Navigate to="dashboard" replace />} />
            </Routes>
          </AdminLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

// Inner component — sits inside both providers so it can access both contexts
function AppRoutes() {
  const { ready, fetchEnquiries } = useData();
  const { setOnLoginSuccess }     = useAuth();

  // Wire fetchEnquiries to run after every successful login
  useEffect(() => {
    setOnLoginSuccess(fetchEnquiries);
  }, [setOnLoginSuccess, fetchEnquiries]);

  // Block ALL rendering until the first API fetch completes — eliminates flash
  if (!ready) return <PageLoader />;

  return (
    <Routes>
      <Route path="/admin/*" element={<AdminRoutes />} />
      <Route path="/*"       element={<PublicLayout />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
