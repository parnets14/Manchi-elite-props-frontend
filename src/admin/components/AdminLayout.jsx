import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MdDashboard, MdImage, MdApartment, MdContactPhone,
  MdEmail, MdArticle, MdStar, MdSettings,
  MdMenu, MdClose, MdLogout, MdNotifications,
  MdOpenInNew, MdTerrain, MdChevronLeft, MdChevronRight, MdInfoOutline,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import logo from '../../assets/logo.png';

const NAV_ITEMS = [
  { label: 'Dashboard',    path: '/admin/dashboard',    icon: MdDashboard    },
  { label: 'Home Banner',  path: '/admin/home-banner',  icon: MdImage        },
  { label: 'About Page',   path: '/admin/about-page',   icon: MdInfoOutline  },
  { label: 'Projects',     path: '/admin/projects',     icon: MdApartment    },
  { label: 'Contact Page', path: '/admin/contact-page', icon: MdContactPhone },
  { label: 'Enquiries',    path: '/admin/enquiries',    icon: MdEmail, badge: true },
  { label: 'Lands For Sale', path: '/admin/lands', icon: MdTerrain },
  { label: 'Blog Posts',   path: '/admin/blogs',        icon: MdArticle      },
  { label: 'Testimonials', path: '/admin/testimonials', icon: MdStar         },
  { label: 'Settings',     path: '/admin/settings',     icon: MdSettings     },
];

function SidebarContent({ collapsed, newEnquiryCount, location, onClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-200 ${collapsed ? 'justify-center' : ''}`}>
        <img src={logo} alt="MEP" className="h-11 w-auto object-contain shrink-0" />
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-heading font-bold text-[#c9a84c] text-sm leading-tight">MEP Admin</p>
            <p className="text-gray-400 text-xs">Control Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-0.5 px-2">
          {NAV_ITEMS.map(({ label, path, icon: Icon, badge }) => {
            const active = location.pathname === path;
            const count  = badge ? newEnquiryCount : 0;
            return (
              <li key={path}>
                <Link
                  to={path}
                  onClick={onClose}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-sm transition-all duration-150 group relative ${
                    active
                      ? 'bg-[#c9a84c]/15 text-[#c9a84c] border-l-2 border-[#c9a84c]'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100 border-l-2 border-transparent'
                  }`}
                >
                  <Icon className={`text-xl shrink-0 ${active ? 'text-[#c9a84c]' : 'text-gray-400 group-hover:text-gray-700'}`} />
                  {!collapsed && (
                    <>
                      <span className="text-sm font-medium flex-1">{label}</span>
                      {count > 0 && (
                        <span className="bg-[#c9a84c] text-[#0d0d0d] text-xs font-black px-2 py-0.5 rounded-full leading-none">
                          {count}
                        </span>
                      )}
                    </>
                  )}
                  {collapsed && count > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#c9a84c] rounded-full" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User + Logout */}
      <div className="border-t border-gray-200 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f0c040] to-[#c9a84c] flex items-center justify-center text-[#0d0d0d] font-black text-sm shrink-0">
              {(admin?.name || 'A').charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-gray-900 text-sm font-semibold truncate">{admin?.name}</p>
              <p className="text-gray-400 text-xs truncate">{admin?.role}</p>
            </div>
            <button onClick={handleLogout} title="Logout"
              className="text-gray-400 hover:text-red-400 transition-colors shrink-0 p-1">
              <MdLogout className="text-xl" />
            </button>
          </div>
        ) : (
          <button onClick={handleLogout} title="Logout"
            className="w-full flex justify-center text-gray-400 hover:text-red-400 transition-colors py-2">
            <MdLogout className="text-xl" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  const { enquiries } = useData();
  const location      = useLocation();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileOpen,       setMobileOpen]       = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const newEnquiryCount = enquiries.filter(e => e.status === 'New').length;
  const currentLabel    = NAV_ITEMS.find(n => n.path === location.pathname)?.label || 'Admin Panel';

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden">

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      <aside className={`fixed top-0 left-0 h-full z-50 w-64 bg-white border-r border-gray-200
        transform transition-transform duration-300 ease-in-out lg:hidden
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="absolute top-4 right-4">
          <button onClick={() => setMobileOpen(false)}
            className="text-gray-400 hover:text-gray-900 p-1 transition-colors">
            <MdClose className="text-xl" />
          </button>
        </div>
        <SidebarContent collapsed={false} newEnquiryCount={newEnquiryCount}
          location={location} onClose={() => setMobileOpen(false)} />
      </aside>

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col flex-shrink-0 bg-white border-r border-gray-200
        transition-all duration-300 ${desktopCollapsed ? 'w-[72px]' : 'w-64'}`}>
        <SidebarContent collapsed={desktopCollapsed} newEnquiryCount={newEnquiryCount}
          location={location} onClose={() => {}} />
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3.5 flex items-center justify-between shrink-0 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)}
              className="lg:hidden text-gray-500 hover:text-[#c9a84c] transition-colors p-1">
              <MdMenu className="text-2xl" />
            </button>
            <button onClick={() => setDesktopCollapsed(!desktopCollapsed)}
              className="hidden lg:flex items-center justify-center text-gray-400 hover:text-[#c9a84c] transition-colors duration-200 p-1">
              {desktopCollapsed
                ? <MdChevronRight className="text-2xl" />
                : <MdChevronLeft  className="text-2xl" />}
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-gray-900 text-base sm:text-lg leading-tight truncate">
                {currentLabel}
              </h1>
              <p className="text-gray-400 text-xs hidden sm:block">Manchi Elite Props</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button className="relative text-gray-400 hover:text-[#c9a84c] transition-colors p-1" title="Enquiries">
              <MdNotifications className="text-2xl" />
              {newEnquiryCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#c9a84c] rounded-full text-[#0d0d0d] text-[9px] font-black flex items-center justify-center">
                  {newEnquiryCount}
                </span>
              )}
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#c9a84c] border border-gray-300 hover:border-[#c9a84c]/50 px-3 py-1.5 transition-all duration-200">
              <MdOpenInNew className="text-sm" />
              View Site
            </a>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}
