import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { MdClose, MdOutlineCalendarToday, MdOutlineAccessTime, MdArrowForward, MdOutlineSearch } from 'react-icons/md';

// Allow the HTML produced by the admin editor, including inline text colors,
// while stripping scripts, event handlers and any other styles.
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...defaultSchema.tagNames, 'u', 'span', 'font'],
  attributes: {
    ...defaultSchema.attributes,
    span: ['style'],
    font: ['color'],
  },
};

const SAFE_STYLE = /^\s*color\s*:\s*(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)\s*;?\s*$/i;
const keepOnlyColorStyle = () => (tree) => {
  const walk = (node) => {
    if (node.properties?.style && !SAFE_STYLE.test(String(node.properties.style))) {
      delete node.properties.style;
    }
    node.children?.forEach(walk);
  };
  walk(tree);
};

const formatDate = (p) => {
  const raw = p.createdAt || p.date;
  if (!raw) return '';
  const d = new Date(raw);
  return isNaN(d) ? String(raw) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const categories = [
  { label: 'All Posts',         value: 'all' },
  { label: 'Market Trends',     value: 'market' },
  { label: 'Investment Tips',   value: 'investment' },
  { label: 'Home Buying Guide', value: 'guide' },
  { label: 'NRI Corner',        value: 'nri' },
  { label: 'Project News',      value: 'news' },
];

const categoryColors = {
  market:     'bg-blue-700/20 text-blue-400 border-blue-500/30',
  investment: 'bg-gold/10 text-gold border-gold/30',
  guide:      'bg-green-700/20 text-green-400 border-green-500/30',
  nri:        'bg-purple-700/20 text-purple-400 border-purple-500/30',
  news:       'bg-red-700/20 text-red-400 border-red-500/30',
};

function CategoryBadge({ category, label }) {
  return (
    <span
      className={`inline-block text-xs font-bold tracking-widest uppercase px-3 py-1 border ${
        categoryColors[category] || 'bg-gold/10 text-gold border-gold/30'
      }`}
    >
      {label}
    </span>
  );
}

function BlogModal({ post, onClose }) {
  if (!post) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm overflow-y-auto py-10 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white max-w-3xl w-full shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gold top line */}
        <div className="h-0.5 w-full bg-gold-gradient" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-10 w-9 h-9 bg-white border border-gray-200 flex items-center justify-center text-gold hover:bg-gold hover:text-white hover:border-gold transition-all duration-300"
          aria-label="Close"
        >
          <MdClose className="w-4 h-4" />
        </button>

        {/* Hero Image */}
        <div className="relative h-72 overflow-hidden">
          <img src={post.img} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-6">
            <CategoryBadge category={post.category} label={post.categoryLabel} />
          </div>
        </div>

        {/* Content */}
        <div className="p-8 md:p-10">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 mb-5 leading-tight">
            {post.title}
          </h2>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-5 text-gray-400 text-sm mb-6 pb-6 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gold-gradient flex items-center justify-center text-gray-900 font-bold text-sm">
                {post.author?.charAt(0)}
              </div>
              <div>
                <p className="text-gray-800 text-sm font-semibold leading-none">{post.author}</p>
                <p className="text-gray-400 text-xs mt-0.5">{post.authorRole}</p>
              </div>
            </div>
            <span className="flex items-center gap-1.5">
              <MdOutlineCalendarToday className="w-3.5 h-3.5" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <MdOutlineAccessTime className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          {/* Body */}
          <div className="prose prose-gray max-w-none text-gray-600 text-base leading-relaxed
            prose-headings:font-heading prose-headings:text-gray-900
            prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
            prose-strong:text-gray-800 prose-strong:font-semibold
            prose-a:text-[#c9a84c] prose-a:no-underline hover:prose-a:underline
            prose-blockquote:border-l-4 prose-blockquote:border-[#c9a84c] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-gray-500
            prose-code:bg-gray-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono
            prose-pre:bg-gray-900 prose-pre:text-gray-100
            prose-ul:list-disc prose-ol:list-decimal prose-li:marker:text-[#c9a84c]
            prose-img:rounded prose-hr:border-gray-200">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema], keepOnlyColorStyle]}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-gold/60 border border-gold/20 px-3 py-1 hover:border-gold hover:text-gold transition-colors duration-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="mt-8 p-5 bg-[#f9f7f4] border border-gray-100">
            <p className="font-heading font-semibold text-gray-900 mb-1">Interested in investing?</p>
            <p className="text-gray-500 text-sm mb-4">Talk to a Manchi Elite Props advisor for personalised guidance.</p>
            <Link to="/contact" onClick={onClose} className="btn-gold text-sm py-2 px-6">
              Book a Free Consultation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Blog() {
  const { blogs } = useData();
  // Admin stores `category` as the label and `categoryKey` as the slug; normalise for display
  const posts = blogs
    .map((b) => ({
      ...b,
      categoryLabel: b.categoryLabel || b.category,
      category: b.categoryKey || b.category,
      date: formatDate(b),
    }));
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);

  const featured = posts.find((p) => p.featured);
  const filtered = posts.filter((p) => {
    const matchCat = activeCategory === 'all' || (p.categoryKey || p.category) === activeCategory;
    return matchCat && !p.featured;
  });

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1455587734955-081b22074882?w=1400&q=80')` }}
        />
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Insights & Updates</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold !text-white mb-4">
            MEP <span className="text-gold">Blog</span>
          </h1>
          <div className="w-14 h-0.5 bg-gold-gradient mx-auto mt-4 mb-8" />
          <p className="text-white/60 max-w-2xl mx-auto text-base leading-relaxed">
            Expert insights on real estate trends, investment tips, home buying guides, and the latest news from Manchi Elite Props.
          </p>
        </div>
      </section>

      {/* ── Main Blog Section ── */}
      <section className="py-20 bg-[#f9f7f4]">
        <div className="max-w-7xl mx-auto px-6">

          {/* ── Featured Post ── */}
          {featured && activeCategory === 'all' && (
            <div className="mb-16">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-px bg-gold" />
                <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Featured Article</p>
                <div className="w-8 h-px bg-gold" />
              </div>
              <div
                className="group cursor-pointer grid md:grid-cols-2 gap-0 bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-gold/30 transition-all duration-300 overflow-hidden"
                onClick={() => setSelectedPost(featured)}
              >
                {/* Image */}
                <div className="relative overflow-hidden h-72 md:h-auto">
                  <img
                    src={featured.img}
                    alt={featured.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                </div>
                {/* Content */}
                <div className="p-8 md:p-10 flex flex-col justify-center bg-white">
                  <CategoryBadge category={featured.category} label={featured.categoryLabel} />
                  <h2 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 mt-4 mb-3 leading-tight group-hover:text-gold transition-colors duration-300">
                    {featured.title}
                  </h2>
                  <div className="w-14 h-0.5 bg-gold-gradient mb-5" />
                  <p className="text-gray-500 text-base leading-relaxed mb-5">{featured.excerpt}</p>
                  <div className="flex items-center gap-4 text-gray-400 text-xs mb-6">
                    <span className="flex items-center gap-1.5">
                      <MdOutlineCalendarToday className="w-3.5 h-3.5" />
                      {featured.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MdOutlineAccessTime className="w-3.5 h-3.5" />
                      {featured.readTime}
                    </span>
                  </div>
                  <button className="btn-gold self-start flex items-center gap-2">
                    Read Article
                    <MdArrowForward className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Category Filters ── */}
          <div className="flex flex-wrap gap-3 mb-12">
            {categories.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setActiveCategory(value)}
                className={`px-5 py-2 text-xs font-body tracking-widest uppercase transition-all duration-300 border ${
                  activeCategory === value
                    ? 'bg-[#0a0a0a] text-gold border-[#0a0a0a] font-bold'
                    : 'border-gray-200 text-gray-500 hover:border-gold hover:text-gold bg-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ── Grid + Sidebar ── */}
          <div className="grid lg:grid-cols-3 gap-10">

            {/* Posts Grid */}
            <div className="lg:col-span-2">
              {filtered.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <MdOutlineSearch className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-base">No articles found.</p>
                  <button onClick={() => setActiveCategory('all')} className="mt-4 text-gold text-sm hover:underline">
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-8">
                  {filtered.map((post) => (
                    <div
                      key={post.id}
                      className="group cursor-pointer bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-gold/30 transition-all duration-300 overflow-hidden hover:-translate-y-1"
                      onClick={() => setSelectedPost(post)}
                    >
                      {/* Image */}
                      <div className="relative overflow-hidden h-48">
                        <img
                          src={post.img}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3">
                          <CategoryBadge category={post.category} label={post.categoryLabel} />
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-5">
                        <div className="flex items-center gap-3 text-gray-400 text-xs mb-3">
                          <span className="flex items-center gap-1">
                            <MdOutlineCalendarToday className="w-3 h-3" />
                            {post.date}
                          </span>
                          <span>·</span>
                          <span>{post.readTime}</span>
                        </div>

                        <h3 className="font-heading text-base font-bold text-gray-900 mb-2 leading-snug group-hover:text-gold transition-colors duration-300 line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-4">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gold-gradient flex items-center justify-center text-gray-900 font-bold text-xs">
                              {post.author?.charAt(0)}
                            </div>
                            <span className="text-gray-500 text-xs">{post.author}</span>
                          </div>
                          <span className="text-gold/60 text-xs flex items-center gap-1 group-hover:text-gold transition-colors duration-300">
                            Read More
                            <MdArrowForward className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-8">

              {/* About Widget */}
              <div className="bg-white border border-gray-100 shadow-sm p-6">
                <h4 className="font-heading text-base font-semibold text-gray-900 mb-1 pb-3 border-b border-gray-100">About This Blog</h4>
                <div className="w-8 h-0.5 bg-gold-gradient mb-4" />
                <p className="text-gray-500 text-sm leading-relaxed">
                  The MEP Blog is your go-to resource for real estate news, investment strategies, and expert advice from Bangalore's most trusted property advisors.
                </p>
              </div>

              {/* Categories Widget */}
              <div className="bg-white border border-gray-100 shadow-sm p-6">
                <h4 className="font-heading text-base font-semibold text-gray-900 pb-3 border-b border-gray-100 mb-1">Categories</h4>
                <div className="w-8 h-0.5 bg-gold-gradient mb-4" />
                <ul className="space-y-2">
                  {categories
                    .filter((c) => c.value !== 'all')
                    .map(({ label, value }) => {
                      const count = posts.filter((p) => p.category === value).length;
                      return (
                        <li key={value}>
                          <button
                            onClick={() => setActiveCategory(value)}
                            className={`w-full flex items-center justify-between text-sm py-1.5 transition-colors duration-300 ${
                              activeCategory === value ? 'text-gold' : 'text-gray-500 hover:text-gold'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-gold rounded-full inline-block" />
                              {label}
                            </span>
                            <span className="bg-gold/10 text-gold/70 text-xs px-2 py-0.5">{count}</span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>

              {/* Recent Posts Widget */}
              <div className="bg-white border border-gray-100 shadow-sm p-6">
                <h4 className="font-heading text-base font-semibold text-gray-900 pb-3 border-b border-gray-100 mb-1">Recent Posts</h4>
                <div className="w-8 h-0.5 bg-gold-gradient mb-4" />
                <ul className="space-y-4">
                  {posts.slice(0, 4).map((p) => (
                    <li
                      key={p.id}
                      className="flex gap-3 cursor-pointer group"
                      onClick={() => setSelectedPost(p)}
                    >
                      <img src={p.img} alt={p.title} className="w-16 h-14 object-cover shrink-0" />
                      <div>
                        <p className="text-gray-700 text-xs font-semibold leading-snug group-hover:text-gold transition-colors duration-300 line-clamp-2">
                          {p.title}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">{p.date}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Widget */}
              <div className="bg-[#0a0a0a] border border-gold/20 p-6 text-center">
                <div className="w-8 h-0.5 bg-gold-gradient mx-auto mb-4" />
                <h4 className="font-heading text-base font-bold text-white mb-2">Need Property Advice?</h4>
                <p className="text-white/50 text-sm mb-5">Our experts are just one call away.</p>
                <Link to="/contact" className="btn-gold text-xs py-2.5 px-5">
                  Contact Us
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Stay Updated</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-3">
            Get the Latest <span className="text-gold">Real Estate Insights</span>
          </h2>
          <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          <p className="text-white/50 text-base leading-relaxed mb-8">
            Subscribe to the MEP newsletter and receive expert articles, market updates, and exclusive listings directly in your inbox.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 bg-white/5 border border-gold/20 border-r-0 text-white placeholder-white/30 px-5 py-3.5 outline-none focus:border-gold transition-colors duration-300 text-sm"
            />
            <button type="submit" className="btn-gold py-3.5 px-6 whitespace-nowrap text-sm">
              Subscribe
            </button>
          </form>
          <p className="text-white/30 text-xs mt-4">No spam. Unsubscribe anytime.</p>
        </div>
      </section>

      {/* ── Article Modal ── */}
      <BlogModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </>
  );
}
