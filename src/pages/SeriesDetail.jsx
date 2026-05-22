import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { seriesData as mockData } from '../data/series.js';
import { Star, Bookmark, BookmarkCheck, Search, ChevronRight, Edit } from 'lucide-react';
import CommentSection from '../components/CommentSection';

const SeriesDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, token, isAdmin } = useAuth();
  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chapterSearch, setChapterSearch] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  
  const [chapterPage, setChapterPage] = useState(1);
  const chaptersPerPage = 20;

  useEffect(() => {
    setChapterPage(1);
  }, [chapterSearch]);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await fetch(`/api/series/${slug}`);
        const data = await response.json();
        if (response.ok) setSeries(data);
        else setSeries(mockData.find(s => s.id === parseInt(slug) || s.slug === slug));
      } catch {
        setSeries(mockData.find(s => s.id === parseInt(slug) || s.slug === slug));
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [slug]);

  // Check bookmark status
  useEffect(() => {
    if (token && series?._id) {
      fetch('/api/bookmarks', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setIsBookmarked(data.some(b => b._id === series._id));
          }
        })
        .catch(() => {});
    }
  }, [token, series?._id]);

  const toggleBookmark = async () => {
    if (!user) { navigate('/login'); return; }
    setBookmarkLoading(true);
    try {
      const method = isBookmarked ? 'DELETE' : 'POST';
      const res = await fetch(`/api/bookmarks/${series._id}`, {
        method,
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setIsBookmarked(!isBookmarked);
    } catch {}
    setBookmarkLoading(false);
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!series) return <div className="page"><div className="container text-center">Seri tidak ditemukan.</div></div>;

  const allChapters = series.chapters || [];
  const filteredChapters = allChapters
    .filter(ch => ch && (ch.number?.toString().includes(chapterSearch) || (ch.title && ch.title.toLowerCase().includes(chapterSearch.toLowerCase()))))
    .sort((a, b) => (b?.number || 0) - (a?.number || 0));

  const totalChapterPages = Math.max(1, Math.ceil(filteredChapters.length / chaptersPerPage));
  const currentChapters = filteredChapters.slice(
    (chapterPage - 1) * chaptersPerPage, 
    chapterPage * chaptersPerPage
  );

  return (
    <div className="page">
      <Helmet>
        <title>{`${series.title} Sub Indo - LevelUpScan`}</title>
        <meta name="description" content={`${series.type} ${series.title} Sub Indo. ${series.synopsis?.substring(0, 160)}...`} />
        <meta property="og:title" content={`${series.title} Sub Indo - LevelUpScan`} />
        <meta property="og:description" content={series.synopsis?.substring(0, 160)} />
        <meta property="og:image" content={series.cover} />
        <meta property="og:type" content="book" />
        <meta property="og:url" content={window.location.href} />
        <meta name="keywords" content={`baca ${series.title}, ${series.title} sub indo, ${series.title} bahasa indonesia, manhwa ${series.title}, ${series.title} levelupscan, baca komik ${series.title}, ${series.genres?.join(', ')}`} />
      </Helmet>
      <div className="container">
        {/* Breadcrumbs */}
        <div className="breadcrumbs">
          <Link to="/">Home</Link>
          <ChevronRight />
          <span>{series.title}</span>
        </div>

        {/* Header: Cover + Info */}
        <div className="series-detail-header">
          <div className="series-detail-cover">
            <img src={series.cover} alt={series.title} />
          </div>

          <div className="series-detail-info">
            <div className="series-detail-badges">
              <span className="badge badge-accent">{series.type}</span>
              <span className="badge badge-green">{series.status}</span>
              <span className="badge badge-outline" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Star size={12} fill="#fbbf24" stroke="#fbbf24" /> {series.rating}
              </span>
              {isAdmin && (
                <Link to={`/admin/edit-series/${series._id}`} className="badge badge-outline" style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  <Edit size={12} /> Edit
                </Link>
              )}
            </div>

            <h1 className="series-detail-title">{series.title}</h1>
            <p className="series-detail-alt">{series.altTitle}</p>

            <div style={{ margin: '16px 0', fontSize: '15px', lineHeight: '1.6', color: '#fff' }}>
              {series.synopsis || 'Sinopsis belum tersedia untuk judul ini.'}
            </div>

            <div className="series-meta-grid">
              <div className="series-meta-item">
                <label>Author</label>
                <span>{series.author || 'TBA'}</span>
              </div>
              <div className="series-meta-item">
                <label>Chapters</label>
                <span>{allChapters.length}</span>
              </div>
              <div className="series-meta-item">
                <label>Status</label>
                <span>{series.status}</span>
              </div>
              <div className="series-meta-item">
                <label>Type</label>
                <span>{series.type}</span>
              </div>
            </div>

            <div className="series-genres">
              {series.genres?.map(genre => (
                <Link key={genre} to={`/explore?genre=${genre}`} className="genre-tag">{genre}</Link>
              ))}
            </div>

            <button className="btn-bookmark" onClick={toggleBookmark} disabled={bookmarkLoading} style={{ background: isBookmarked ? '#10b981' : 'var(--accent)' }}>
              {isBookmarked ? <><BookmarkCheck size={16} /> Sudah di Bookmark</> : <><Bookmark size={16} /> Tambah ke Library</>}
            </button>
          </div>
        </div>

        <div className="section-header" style={{ marginTop: 32, marginBottom: 16 }}>
          <div className="section-title">Daftar Chapter</div>
        </div>

        <div>
            <div className="chapter-search">
              <Search />
              <input type="text" placeholder="Cari chapter..." value={chapterSearch} onChange={(e) => setChapterSearch(e.target.value)} />
            </div>

            {filteredChapters.length > 0 ? (
              <>
                <div className="chapter-grid">
                  {currentChapters.map(ch => (
                    <div key={ch._id || ch.id} style={{ position: 'relative' }}>
                      <Link to={`/reader/${series.slug || series._id}/${ch.slug || ch._id}`} className="chapter-item">
                        <div className="chapter-thumb">
                          <img src={ch.thumbnail || series.cover} alt={`Ch ${ch.number}`} />
                        </div>
                        <div className="chapter-info">
                          <h4>Chapter {ch.number}</h4>
                          <p>{ch.createdAt ? new Date(ch.createdAt).toLocaleDateString('id-ID') : 'Baru diunggah'}</p>
                        </div>
                      </Link>
                      {isAdmin && (
                        <Link to={`/admin/edit-chapter/${ch._id}`} style={{ position: 'absolute', top: 8, right: 8, padding: 4, background: 'var(--bg-secondary)', borderRadius: 4, opacity: 0.7 }} title="Edit Chapter">
                          <Edit size={12} />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
                
                {totalChapterPages > 1 && (
                  <div className="pagination">
                    <button 
                      className="pagination-btn" 
                      onClick={() => setChapterPage(p => Math.max(1, p - 1))}
                      disabled={chapterPage === 1}
                    >
                      Previous
                    </button>
                    <span className="pagination-info">Page {chapterPage} of {totalChapterPages}</span>
                    <button 
                      className="pagination-btn" 
                      onClick={() => setChapterPage(p => Math.min(totalChapterPages, p + 1))}
                      disabled={chapterPage === totalChapterPages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">Belum ada chapter yang tersedia.</div>
            )}
          </div>
          
          <CommentSection seriesId={series._id || series.id} />
      </div>
    </div>
  );
};

export default SeriesDetail;
