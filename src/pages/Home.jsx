import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { seriesData as mockData } from '../data/series.js';
import SeriesCard from '../components/SeriesCard.jsx';
import { Flame, ChevronRight, Play, LayoutGrid, List } from 'lucide-react';

const Home = () => {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hero, setHero] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [updateMode, setUpdateMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 18;

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch series
        const seriesRes = await fetch('/api/series');
        const seriesData = await seriesRes.json();
        setSeries(seriesData.length > 0 ? seriesData : mockData);

        // Fetch hero banner setting
        const heroRes = await fetch('/api/settings/hero');
        const heroData = await heroRes.json();
        if (heroData && heroData.series) {
          setHero(heroData);
        }

        // Fetch announcement
        const annRes = await fetch('/api/settings/announcement');
        const annData = await annRes.json();
        setAnnouncement(annData?.text || '');
      } catch {
        setSeries(mockData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  // Hero banner content
  const heroTitle = hero?.customTitle || hero?.series?.title || 'LevelUpScan';
  const heroDesc = hero?.customDescription || hero?.series?.synopsis?.substring(0, 300) || 'Tempat terbaik untuk membaca Manhwa dan Manhua dengan kualitas gambar terbaik.';
  const heroCover = hero?.customImage || hero?.series?.cover || 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?q=80&w=2000';
  const heroLink = hero?.series?._id ? `/series/${hero.series.slug || hero.series._id}` : '/explore';

  const totalPages = Math.max(1, Math.ceil(series.length / itemsPerPage));
  const startIdx = (currentPage - 1) * itemsPerPage;
  const currentSeries = series.slice(startIdx, startIdx + itemsPerPage);

  return (
    <div className="page">
      <Helmet>
        <title>LevelUpScan - Baca Manhwa & Manhua Bahasa Indonesia</title>
        <meta name="description" content="LevelUpScan adalah platform baca manhwa, manhua, dan manga terlengkap dengan kualitas gambar HD dan update tercepat dalam Bahasa Indonesia." />
        <meta property="og:title" content="LevelUpScan - Baca Manhwa Bahasa Indonesia" />
        <meta property="og:description" content="Baca manhwa, manhua favoritmu gratis hanya di LevelUpScan. Update setiap hari dengan kualitas gambar terbaik." />
        <meta property="og:image" content="https://i.ibb.co.com/tMQx1s3b/ai-repair-20260420104912336.webp" />
        <meta property="og:url" content={window.location.href} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      <div className="container">
        <div className="home-layout">
          <div className="home-main">
            {/* Dynamic Hero Banner */}
            <div className="hero">
              <img src={heroCover} alt="Banner" />
              <div className="hero-overlay"></div>
              <div className="hero-content">
                <div className="hero-label">
                  <Flame size={14} /> Featured
                </div>
                <h1>{heroTitle}</h1>
                <p>{heroDesc}</p>
                <Link to={heroLink} className="btn-accent">
                  <Play size={14} /> Baca Sekarang
                </Link>
              </div>
            </div>
          </div>

          <div className="home-sidebar" style={{ paddingTop: 0 }}>
            <div className="section-header" style={{ marginBottom: 16 }}>
              <div className="section-title">Pengumuman</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Card 1 (Dinamis dari Admin) */}
              <div style={{ display: 'flex', gap: 12, backgroundColor: '#212125', padding: 12, borderRadius: 12 }}>
                <div style={{ width: 64, height: 64, borderRadius: 8, backgroundColor: '#2a2a30', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div style={{ fontSize: 32, fontWeight: 900, color: '#60a5fa' }}>L</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <h3 style={{ fontSize: 13, fontWeight: 800, color: '#fff', marginBottom: 6, lineHeight: 1.4 }}>
                    {announcement || 'Pengumuman Maintenance'}
                  </h3>
                  <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>Hari ini</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          {/* Rekomendasi */}
          <div className="section-header">
            <div className="section-title">Rekomendasi</div>
          </div>
          <div className="manga-grid recommendation-grid" style={{ marginBottom: 48 }}>
            {series.slice(0, 6).map((s) => (
              <SeriesCard key={s._id || s.id} series={s} hideChapters={true} />
            ))}
          </div>

          {/* Update Terbaru */}
          <div className="section-header">
            <div className="section-title">Update Terbaru</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Link to="/explore" style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                Lihat Semua <ChevronRight size={14} />
              </Link>
              <div style={{ display: 'flex', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: 2 }}>
                <button 
                  onClick={() => setUpdateMode('grid')}
                  style={{ padding: '6px', borderRadius: 6, background: updateMode === 'grid' ? 'var(--accent)' : 'transparent', color: updateMode === 'grid' ? '#fff' : 'var(--text-muted)' }}
                >
                  <LayoutGrid size={16} />
                </button>
                <button 
                  onClick={() => setUpdateMode('list')}
                  style={{ padding: '6px', borderRadius: 6, background: updateMode === 'list' ? 'var(--accent)' : 'transparent', color: updateMode === 'list' ? '#fff' : 'var(--text-muted)' }}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>
          <div className={`manga-grid ${updateMode === 'list' ? 'list-mode' : ''}`}>
            {currentSeries.map((s, idx) => (
              <SeriesCard key={`${s._id || s.id}-${idx}`} series={s} layoutMode={updateMode} />
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="pagination-info">Page {currentPage} of {totalPages}</span>
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
