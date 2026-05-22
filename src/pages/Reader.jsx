import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ChevronLeft, ChevronRight, List, ArrowUp, ArrowDown, Home, Search, X, Settings, Play, Pause } from 'lucide-react';
import CommentSection from '../components/CommentSection';

const Reader = () => {
  const { seriesSlug, chapterSlug } = useParams();
  const navigate = useNavigate();
  const [chapter, setChapter] = useState(null);
  const [seriesData, setSeriesData] = useState(null);
  const [allChapters, setAllChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [showNav, setShowNav] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrollRestored, setScrollRestored] = useState(false);

  // Feature States
  const [isAutoScroll, setIsAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [imageFit, setImageFit] = useState(false); // false = constrained, true = full width
  const [isEyeCare, setIsEyeCare] = useState(false); // true = dark filter

  const imagesContainerRef = useRef(null);

  // Save scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (!loading && chapter?._id) {
        sessionStorage.setItem(`scroll_${chapter._id}`, window.scrollY);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, chapter?._id]);

  // Restore scroll position after loading
  useEffect(() => {
    if (!loading && !scrollRestored && chapter?._id) {
      const savedPos = sessionStorage.getItem(`scroll_${chapter._id}`);
      if (savedPos) {
        // Small delay to allow images to start rendering with content-visibility
        setTimeout(() => {
          window.scrollTo({ top: parseInt(savedPos), behavior: 'instant' });
          setScrollRestored(true);
        }, 100);
      } else {
        setScrollRestored(true);
      }
    }
  }, [loading, chapter?._id, scrollRestored]);

  useEffect(() => {
    const fetchChapterAndSeries = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/series/${seriesSlug}/chapters/${chapterSlug}`);
        const data = await response.json();
        if (response.ok) {
          setChapter(data);
          
          if (data.series && (data.series._id || data.series.slug)) {
            const targetId = seriesSlug || data.series.slug || data.series._id;
            const seriesRes = await fetch(`/api/series/${targetId}`);
            const sData = await seriesRes.json();
            if (seriesRes.ok) {
              setSeriesData(sData);
              const sorted = [...(sData.chapters || [])].sort((a, b) => (b?.number || 0) - (a?.number || 0));
              setAllChapters(sorted);
            }
          }
        }
      } catch (err) {
        console.error("Fetch chapter/series failed", err);
      } finally {
        setLoading(false);
        setSearchQuery('');
        setIsAutoScroll(false);
      }
    };
    fetchChapterAndSeries();
  }, [chapterSlug, seriesSlug]);

  // Handle scroll to top only when chapter changes, not on refresh
  const prevChapterId = useRef(chapter?._id);
  useEffect(() => {
    if (prevChapterId.current !== chapter?._id) {
      window.scrollTo(0, 0);
      setShowNav(false);
      setDrawerOpen(false);
      setSettingsOpen(false);
      setScrollRestored(false);
      prevChapterId.current = chapter?._id;
    }
  }, [chapter?._id]);

  // Auto Scroll Engine
  useEffect(() => {
    let animationFrameId;
    const smoothScroll = () => {
      if (isAutoScroll) {
        window.scrollBy(0, scrollSpeed);
        animationFrameId = requestAnimationFrame(smoothScroll);
      }
    };
    if (isAutoScroll) {
      animationFrameId = requestAnimationFrame(smoothScroll);
    }
    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isAutoScroll, scrollSpeed]);

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!chapter) return <div className="page"><div className="container text-center">Chapter tidak ditemukan.</div></div>;

  let prevChapter = null;
  let nextChapter = null;
  if (allChapters.length > 0) {
    const currentNum = chapter.number;
    const ascChapters = [...allChapters].sort((a, b) => (a?.number || 0) - (b?.number || 0));
    prevChapter = [...ascChapters].reverse().find(c => c && c.number < currentNum);
    nextChapter = ascChapters.find(c => c && c.number > currentNum);
  }

  const handleToggleNav = () => {
    if (!drawerOpen && !settingsOpen) {
      setShowNav(!showNav);
    }
  };

  const toggleAutoScroll = (e) => {
    e.stopPropagation();
    setIsAutoScroll(!isAutoScroll);
  };

  const filteredChapters = allChapters.filter(ch => 
    ch && ch.number?.toString().includes(searchQuery)
  );

  return (
    <div className={`reader-page ${isEyeCare ? 'eye-care' : ''}`}>
      <Helmet>
        <title>{`${seriesData?.title || 'Manhwa'} Chapter ${chapter.number} Sub Indo - LevelUpScan`}</title>
        <meta name="description" content={`${seriesData?.title} Chapter ${chapter.number} Sub Indo secara online gratis. Kualitas gambar terbaik dan tercepat.`} />
        <meta property="og:title" content={`${seriesData?.title} Chapter ${chapter.number} Sub Indo - LevelUpScan`} />
        <meta property="og:description" content={`Lanjutkan membaca ${seriesData?.title} di LevelUpScan. Chapter ${chapter.number} sudah tersedia.`} />
        <meta property="og:image" content={chapter.thumbnail || seriesData?.cover} />
        <meta property="og:url" content={window.location.href} />
        <meta name="keywords" content={`baca ${seriesData?.title} chapter ${chapter.number} sub indo, ${seriesData?.title} chapter ${chapter.number} bahasa indonesia, ${seriesData?.title} ch ${chapter.number} sub indo, levelupscan ${seriesData?.title}, baca manhwa ${seriesData?.title} sub indo`} />
      </Helmet>
      {/* Top Overlay */}
      <div className={`reader-nav-top ${showNav ? 'visible' : ''}`}>
        <Link to={`/series/${seriesSlug || seriesData?.slug || chapter.series?._id}`} className="reader-nav-back">
          <ChevronLeft size={22} color="#fff" />
        </Link>
        <div className="reader-title-center">
          {seriesData?.title || chapter.series?.title || 'Loading...'} 
          <ChevronRight size={14} color="var(--text-muted)" />
          <span className="reader-chapter-highlight">Chapter {chapter.number}</span>
        </div>
        <Link to="/" className="reader-nav-back">
          <Home size={20} color="#fff" />
        </Link>
      </div>

      {/* Images Container */}
      <div 
        className={`reader-images-fullscreen ${imageFit ? 'fit-width' : ''}`} 
        ref={imagesContainerRef}
        onClick={handleToggleNav}
      >
        {chapter.images && chapter.images.map((img, index) => (
          <img key={index} src={img} alt={`Page ${index + 1}`} loading="lazy" />
        ))}
        {/* End of chapter marker */}
        <div className="reader-end-marker">
          Akhir dari Chapter {chapter.number}
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '100px' }}>
        <CommentSection chapterId={chapter._id} />
      </div>

      {/* Bottom Overlay Navbar */}
      <div className={`reader-overlay-bottom ${showNav ? 'visible' : ''}`}>
        <div className="reader-bottom-cluster">
          
          <Link 
            to={prevChapter ? `/reader/${seriesSlug || seriesData?.slug}/${prevChapter.slug || prevChapter._id}` : `#`}
            className={`reader-bottom-btn ${!prevChapter ? 'disabled' : ''}`} 
            title={prevChapter ? `Chapter ${prevChapter.number}` : ''}
          >
            <ChevronLeft size={24} />
          </Link>

          <button className="reader-bottom-btn" title="Pengaturan" onClick={(e) => { e.stopPropagation(); setSettingsOpen(true); setDrawerOpen(false); }}>
            <Settings size={20} />
          </button>

          <button className="reader-bottom-btn" title={isAutoScroll ? "Pause" : "Auto Scroll"} onClick={toggleAutoScroll}>
            {isAutoScroll ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          </button>

          <button className="reader-bottom-btn" title="Daftar Chapter" onClick={(e) => { e.stopPropagation(); setDrawerOpen(true); setSettingsOpen(false); }}>
            <List size={20} />
          </button>

          <Link 
            to={nextChapter ? `/reader/${seriesSlug || seriesData?.slug}/${nextChapter.slug || nextChapter._id}` : `#`} 
            className={`reader-bottom-btn ${!nextChapter ? 'disabled' : ''}`} 
            title={nextChapter ? `Chapter ${nextChapter.number}` : ''}
          >
            <ChevronRight size={24} />
          </Link>
          
        </div>
      </div>

      {/* Settings Drawer (Modal) */}
      <div className={`reader-drawer-backdrop ${settingsOpen ? 'open' : ''}`} onClick={() => setSettingsOpen(false)}></div>
      <div className={`reader-drawer ${settingsOpen ? 'open' : ''}`}>
        <div className="reader-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#fff' }}>Pengaturan Baca</h3>
            <button onClick={() => setSettingsOpen(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
          </div>
        </div>
        <div className="reader-drawer-settings-list">
          <div className="setting-group">
            <div className="setting-label">Tampilan Lebar (Desktop)</div>
            <div className="setting-options">
              <button className={`setting-btn ${!imageFit ? 'active' : ''}`} onClick={() => setImageFit(false)}>Statis</button>
              <button className={`setting-btn ${imageFit ? 'active' : ''}`} onClick={() => setImageFit(true)}>Layar Penuh</button>
            </div>
          </div>
          <div className="setting-group">
            <div className="setting-label">Perlindungan Mata</div>
            <div className="setting-options">
              <button className={`setting-btn ${!isEyeCare ? 'active' : ''}`} onClick={() => setIsEyeCare(false)}>Normal</button>
              <button className={`setting-btn ${isEyeCare ? 'active' : ''}`} onClick={() => setIsEyeCare(true)}>Eye Care</button>
            </div>
          </div>
          <div className="setting-group">
            <div className="setting-label">Kecepatan Scroll (*Play*)</div>
            <div className="setting-options">
              <button className={`setting-btn ${scrollSpeed === 0.5 ? 'active' : ''}`} onClick={() => setScrollSpeed(0.5)}>Lambat</button>
              <button className={`setting-btn ${scrollSpeed === 1 ? 'active' : ''}`} onClick={() => setScrollSpeed(1)}>Normal</button>
              <button className={`setting-btn ${scrollSpeed === 2 ? 'active' : ''}`} onClick={() => setScrollSpeed(2)}>Cepat</button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Drawer (Modal) */}
      <div className={`reader-drawer-backdrop ${drawerOpen ? 'open' : ''}`} onClick={() => setDrawerOpen(false)}></div>
      <div className={`reader-drawer ${drawerOpen ? 'open' : ''}`}>
        <div className="reader-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#fff' }}>Daftar Chapter</h3>
            <button onClick={() => setDrawerOpen(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
          </div>
          <div className="reader-drawer-search">
            <Search size={16} />
            <input 
              type="number" 
              placeholder="Cari chapter..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="reader-drawer-list">
          {filteredChapters.length > 0 ? filteredChapters.map(ch => (
            <Link 
              key={ch._id}
              to={`/reader/${seriesSlug || seriesData?.slug}/${ch.slug || ch._id}`}
              className={`reader-drawer-item ${ch._id === chapter._id ? 'active' : ''}`}
            >
              <div className="chapter-name">Chapter {ch.number}</div>
            </Link>
          )) : (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
              Chapter tidak ditemukan
            </div>
          )}
        </div>
      </div>

      {/* Floating Scroll Buttons */}
      <div className={`fab-scroll-container ${showNav ? 'visible' : ''}`}>
        <button 
          className="fab-scroll" 
          onClick={(e) => { e.stopPropagation(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        >
          <ArrowUp size={20} />
        </button>
        <button 
          className="fab-scroll" 
          onClick={(e) => { e.stopPropagation(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }}
        >
          <ArrowDown size={20} />
        </button>
      </div>

    </div>
  );
};

export default Reader;
