import axios from 'axios';

// All requests go through Vite's proxy in dev → https://manchieliteprops.com
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mep_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear stored credentials and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mep_token');
      localStorage.removeItem('mep_admin');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login : (data)  => api.post('/auth/login', data),
  me    : ()      => api.get('/auth/me'),
};

// ── Projects ─────────────────────────────────────────────────────────────────
export const projectsAPI = {
  getAll  : (params) => api.get('/projects', { params }),
  getOne  : (id)     => api.get(`/projects/${id}`),
  create  : (data)   => api.post('/projects', data),
  update  : (id, data) => api.put(`/projects/${id}`, data),
  remove  : (id)     => api.delete(`/projects/${id}`),
};

// ── Testimonials ──────────────────────────────────────────────────────────────
export const testimonialsAPI = {
  getAll  : (params) => api.get('/testimonials', { params }),
  create  : (data)   => api.post('/testimonials', data),
  update  : (id, data) => api.put(`/testimonials/${id}`, data),
  remove  : (id)     => api.delete(`/testimonials/${id}`),
};

// ── Blogs ─────────────────────────────────────────────────────────────────────
export const blogsAPI = {
  getAll  : (params) => api.get('/blogs', { params }),
  getOne  : (id, admin = false) => api.get(`/blogs/${id}`, { params: admin ? { admin: 'true' } : {} }),
  create  : (data)   => api.post('/blogs', data),
  update  : (id, data) => api.put(`/blogs/${id}`, data),
  remove  : (id)     => api.delete(`/blogs/${id}`),
};

// ── Enquiries ─────────────────────────────────────────────────────────────────
export const enquiriesAPI = {
  getAll       : (params) => api.get('/enquiries', { params }),
  create       : (data)   => api.post('/enquiries', data),         // public
  updateStatus : (id, status) => api.patch(`/enquiries/${id}/status`, { status }),
  remove       : (id)     => api.delete(`/enquiries/${id}`),
};

// ── Banner ────────────────────────────────────────────────────────────────────
// -- Lands for sale --
export const landsAPI = {
  getAll      : (params)   => api.get('/lands', { params }),          // public
  getOne      : (id)       => api.get(`/lands/${id}`),             // public
  getAllAdmin : ()         => api.get('/lands/admin/all'),
  create      : (data)     => api.post('/lands', data),
  update      : (id, data) => api.put(`/lands/${id}`, data),
  remove      : (id)       => api.delete(`/lands/${id}`),
};

export const bannerAPI = {
  get    : ()      => api.get('/banner'),
  update : (data)  => api.put('/banner', data),
  upload : (file)  => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/banner/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsAPI = {
  get    : ()          => api.get('/settings'),
  update : (data)      => api.put('/settings', data),
  addFaq : (faq)       => api.post('/settings/faqs', faq),
  updateFaq : (id, faq) => api.put(`/settings/faqs/${id}`, faq),
  deleteFaq : (id)     => api.delete(`/settings/faqs/${id}`),
  addBullet    : (text)  => api.post('/settings/bullets', { text }),
  deleteBullet : (id)    => api.delete(`/settings/bullets/${id}`),
};

// ── About page (singleton) ────────────────────────────────────────────────────
export const aboutAPI = {
  get    : ()     => api.get('/about'),
  update : (data) => api.put('/about', data),
  reset  : ()     => api.post('/about/reset'),
};

// ── File upload (generic) ─────────────────────────────────────────────────────
export const uploadAPI = {
  upload : (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  remove : (url) => api.delete('/upload', { data: { url } }),
};

export default api;
