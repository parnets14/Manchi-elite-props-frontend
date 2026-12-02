import { Link } from 'react-router-dom';
import {
  MdApartment, MdEmail, MdArticle, MdStar,
  MdImage, MdConstruction, MdInbox, MdEdit,
  MdArrowForward, MdAdd, MdTrendingUp,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const statusStyle = {
  New:       'bg-blue-500/15 text-blue-500 border border-blue-500/30',
  Contacted: 'bg-[#c9a84c]/15 text-[#c9a84c] border border-[#c9a84c]/30',
  Closed:    'bg-green-500/15 text-green-600 border border-green-500/30',
};

const projectStatusStyle = {
  'Ongoing':       'bg-[#c9a84c]/15 text-[#c9a84c]',
  'New Launch':    'bg-blue-500/15 text-blue-500',
  'Ready to Move': 'bg-green-500/15 text-green-600',
  'Available':     'bg-purple-500/15 text-purple-500',
};

const colorMap = {
  gold:   { bg: 'bg-[#c9a84c]/10', text: 'text-[#c9a84c]', border: 'border-[#c9a84c]/20' },
  blue:   { bg: 'bg-blue-500/10',  text: 'text-blue-500',  border: 'border-blue-500/20'  },
  purple: { bg: 'bg-purple-500/10',text: 'text-purple-500',border: 'border-purple-500/20'},
  green:  { bg: 'bg-green-500/10', text: 'text-green-600', border: 'border-green-500/20' },
};

export default function Dashboard() {
  const { admin }  = useAuth();
  const { projects, enquiries, blogs, testimonials } = useData();

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const newEnq   = enquiries.filter(e => e.status === 'New').length;

  const stats = [
    {
      label: 'Total Projects', value: String(projects.length),
      change: `${projects.filter(p => p.status === 'New Launch').length} new launches`,
      up: true, color: 'gold', Icon: MdApartment,
    },
    {
      label: 'New Enquiries', value: String(newEnq),
      change: `${enquiries.length} total enquiries`,
      up: newEnq > 0, color: 'blue', Icon: MdEmail,
    },
    {
      label: 'Blog Posts', value: String(blogs.length),
      change: `${blogs.filter(b => b.featured).length} featured`,
      up: false, color: 'purple', Icon: MdArticle,
    },
    {
      label: 'Testimonials', value: String(testimonials.length),
      change: `${testimonials.filter(t => t.status === 'Active').length} active`,
      up: true, color: 'green', Icon: MdStar,
    },
  ];

  const recentEnquiries = [...enquiries].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);
  const recentProjects  = [...projects].slice(0, 4);

  const quickActions = [
    { label: 'Home Banner',    path: '/admin/home-banner',  Icon: MdImage,       color: 'text-pink-500',   bg: 'bg-pink-50'    },
    { label: 'Add Project',    path: '/admin/projects',     Icon: MdConstruction,color: 'text-blue-500',   bg: 'bg-blue-50'    },
    { label: 'View Enquiries', path: '/admin/enquiries',    Icon: MdInbox,       color: 'text-[#c9a84c]',  bg: 'bg-[#c9a84c]/10'},
    { label: 'Write Blog',     path: '/admin/blogs',        Icon: MdEdit,        color: 'text-purple-500', bg: 'bg-purple-50'  },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome */}
      <div className="bg-white border border-gray-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-gray-400 text-sm">{greeting},</p>
          <h2 className="font-heading text-2xl font-bold text-gray-900 mt-0.5 flex items-center gap-2">
            {admin?.name} 👋
          </h2>
          <p className="text-gray-400 text-sm mt-1">Here's what's happening with MEP today.</p>
        </div>
        <Link to="/admin/projects"
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-5 py-2.5 hover:opacity-90 transition-opacity">
          <MdAdd className="text-lg" />
          Add Project
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, change, up, color, Icon }) => {
          const c = colorMap[color];
          return (
            <div key={label} className={`bg-white border ${c.border} p-5 hover:shadow-sm transition-shadow`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 ${c.bg} flex items-center justify-center ${c.text} rounded-sm`}>
                  <Icon className="text-2xl" />
                </div>
                <span className={`text-xs font-semibold flex items-center gap-1 ${up ? 'text-green-500' : 'text-gray-400'}`}>
                  {up ? <MdTrendingUp className="text-sm" /> : '—'} {change}
                </span>
              </div>
              <p className={`font-heading text-3xl font-black ${c.text}`}>{value}</p>
              <p className="text-gray-500 text-sm mt-1">{label}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Enquiries + Projects */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Enquiries */}
        <div className="lg:col-span-2 bg-white border border-gray-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="font-heading font-bold text-gray-900 flex items-center gap-2">
              <MdEmail className="text-[#c9a84c] text-lg" /> Recent Enquiries
            </h3>
            <Link to="/admin/enquiries"
              className="text-[#c9a84c] text-xs hover:text-[#f0c040] transition-colors flex items-center gap-1">
              View All <MdArrowForward className="text-sm" />
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-300 gap-3">
              <MdInbox className="text-5xl" />
              <p className="text-sm text-gray-400">No enquiries yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Name', 'Type', 'City', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left text-gray-400 text-xs font-medium px-6 py-3 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentEnquiries.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="text-gray-900 font-medium">{e.name}</p>
                        <p className="text-gray-400 text-xs">{e.phone}</p>
                      </td>
                      <td className="px-4 py-3.5 text-gray-500">{e.type}</td>
                      <td className="px-4 py-3.5 text-gray-500">{e.city}</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-xs font-bold tracking-wide px-2.5 py-1 ${statusStyle[e.status]}`}>{e.status}</span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-400 text-xs">
                        {e.date || (e.createdAt ? new Date(e.createdAt).toLocaleDateString() : '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="bg-white border border-gray-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="font-heading font-bold text-gray-900 flex items-center gap-2">
              <MdApartment className="text-[#c9a84c] text-lg" /> Projects
            </h3>
            <Link to="/admin/projects"
              className="text-[#c9a84c] text-xs hover:text-[#f0c040] transition-colors flex items-center gap-1">
              View All <MdArrowForward className="text-sm" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-300 gap-3">
                <MdApartment className="text-4xl" />
                <p className="text-sm text-gray-400">No projects yet.</p>
              </div>
            ) : recentProjects.map(p => (
              <div key={p.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-gray-900 text-sm font-medium leading-snug">{p.name}</p>
                  <span className={`text-xs px-2 py-0.5 shrink-0 ${projectStatusStyle[p.status] || 'bg-gray-100 text-gray-400'}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-gray-400 text-xs">{p.type} · {p.location}</p>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-gray-200">
            <Link to="/admin/projects"
              className="flex items-center justify-center gap-2 w-full border border-gray-300 text-[#c9a84c] text-xs font-bold tracking-widest uppercase py-2.5 hover:bg-gray-50 transition-colors">
              <MdAdd className="text-base" /> Add New Project
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map(({ label, path, Icon, color, bg }) => (
          <Link key={label} to={path}
            className="bg-white border border-gray-200 hover:border-[#c9a84c]/40 p-6 text-center transition-all hover:-translate-y-0.5 hover:shadow-sm group">
            <div className={`w-14 h-14 ${bg} rounded-full flex items-center justify-center mx-auto mb-3`}>
              <Icon className={`text-3xl ${color}`} />
            </div>
            <p className="text-gray-600 text-sm font-medium group-hover:text-gray-900 transition-colors">{label}</p>
          </Link>
        ))}
      </div>

    </div>
  );
}
