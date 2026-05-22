import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { seriesData } from '../data/series';
import SeriesCard from '../components/SeriesCard';
import { Search, ChevronDown, Filter, X, Check } from 'lucide-react';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allSeries, setAllSeries] = useState([]);
  const [activeType, setActiveType] = useState('Semua');
  const [activeGenres, setActiveGenres] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [availableGenres, setAvailableGenres] = useState([]);
  const [activeStatus, setActiveStatus] = useState('Semua');
  const [activeOrder, setActiveOrder] = useState('Terbaru');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'genre', 'status', 'type', 'order'
  const [loading, setLoading] = useState(true);
  const inputRef = useRef(null);
  const filterRef = useRef(null);

  // Sync search query from URL when it changes
  useEffect(() => {
    const q = searchParams.get('search');
    const g = searchParams.get('genre');
    const t = searchParams.get('type');
    
    if (q !== null) setSearchQuery(q);
    if (g) {
      setActiveGenres([g]);
      setIsFilterOpen(true);
    }
    if (t) {
      setActiveType(t);
      setIsFilterOpen(true);
    }
  }, [searchParams]);

  // Update URL search param when searchQuery state changes (optional but good for UX)
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const toggleGenre = (genre) => {
    if (genre === 'Semua') {
      setActiveGenres([]);
    } else {
      setActiveGenres(prev => 
        prev.includes(genre) 
          ? prev.filter(g => g !== genre) 
          : [...prev, genre]
      );
    }
  };

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        const response = await fetch('/api/series');
        const data = await response.json();
        setAllSeries(data.length > 0 ? data : seriesData);
      } catch {
        setAllSeries(seriesData);
      } finally {
        setLoading(false);
      }
    };
    fetchSeries();
  }, []);

  // When type changes, compute available genres from matching series
  useEffect(() => {
    const filtered = activeType === 'Semua'
      ? allSeries
      : allSeries.filter(s => s.type === activeType);
    
    const genreSet = new Set();
    filtered.forEach(s => {
      (s.genres || []).forEach(g => genreSet.add(g));
    });
    setAvailableGenres([...genreSet].sort());
    // Don't reset genres automatically here to allow persistence
  }, [activeType, allSeries]);

  const typeFilters = ['Semua', 'Manhwa', 'Manhua', 'Manga'];

  const filteredSeries = allSeries
    .filter(s => {
      const query = searchQuery.toLowerCase();
      const matchSearch = s.title.toLowerCase().includes(query) || 
                         (s.altTitle && s.altTitle.toLowerCase().includes(query));
      const matchType = activeType === 'Semua' || s.type === activeType;
      const matchStatus = activeStatus === 'Semua' || s.status === activeStatus;
      const matchGenre = activeGenres.length === 0 || activeGenres.every(g => (s.genres || []).includes(g));
      return matchSearch && matchType && matchStatus && matchGenre;
    })
    .sort((a, b) => {
      if (activeOrder === 'Terbaru') return new Date(b.updatedAt) - new Date(a.updatedAt);
      if (activeOrder === 'Nama (A-Z)') return a.title.localeCompare(b.title);
      if (activeOrder === 'Populer') return b.rating - a.rating;
      return 0;
    });

  return (
    <div className="page">
      <Helmet>
        <title>Explore Manhwa & Manhua - LevelUpScan</title>
        <meta name="description" content="Temukan berbagai macam manhwa, manhua, dan manga terbaik. Filter berdasarkan genre, tipe, dan cari judul favoritmu di LevelUpScan." />
        <meta property="og:title" content="Jelajahi Koleksi Manhwa - LevelUpScan" />
        <meta property="og:description" content="Cari dan temukan bacaan manhwa terbaikmu di LevelUpScan." />
        <meta property="og:url" content={window.location.href} />
      </Helmet>
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>
            Jelajahi <span style={{ color: 'var(--accent)' }}>Koleksi</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Temukan ribuan judul manhwa dan manhua favoritmu.
          </p>
        </div>

        {/* Search & Advanced Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24, alignItems: 'center' }}>
          <form 
            onSubmit={(e) => { 
              e.preventDefault(); 
              if (inputRef.current) inputRef.current.blur(); 
            }}
            style={{ position: 'relative', flex: 1, minWidth: '280px' }}
          >
            <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', width: 18, height: 18 }} />
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              placeholder="Cari judul..."
              style={{ paddingLeft: 40 }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          
          <button 
            className={`btn-filter-toggle ${isFilterOpen ? 'active' : ''}`}
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <Filter size={16} /> {isFilterOpen ? 'Tutup Filter' : 'Filter Lanjutan'}
          </button>
        </div>

        {isFilterOpen && (
          <div className="advanced-filters" ref={filterRef}>
            <div className="filter-dropdown-bar">
              {/* Genre Dropdown */}
              <div className="filter-dropdown-item">
                <button 
                  className={`filter-dropdown-btn ${openDropdown === 'genre' ? 'active' : ''}`}
                  onClick={() => toggleDropdown('genre')}
                >
                  Genre: {activeGenres.length === 0 ? 'Semua' : `${activeGenres.length} Terpilih`} <ChevronDown size={14} />
                </button>
                {openDropdown === 'genre' && (
                  <div className="filter-dropdown-content genre-grid">
                    <button 
                      className={`genre-item ${activeGenres.length === 0 ? 'selected' : ''}`}
                      onClick={() => { toggleGenre('Semua'); }}
                    >
                      Semua
                    </button>
                    {availableGenres.map(g => (
                      <button 
                        key={g} 
                        className={`genre-item ${activeGenres.includes(g) ? 'selected' : ''}`}
                        onClick={() => { toggleGenre(g); }}
                      >
                        {activeGenres.includes(g) && <Check size={12} />} {g}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Dropdown */}
              <div className="filter-dropdown-item">
                <button 
                  className={`filter-dropdown-btn ${openDropdown === 'status' ? 'active' : ''}`}
                  onClick={() => toggleDropdown('status')}
                >
                  Status: {activeStatus} <ChevronDown size={14} />
                </button>
                {openDropdown === 'status' && (
                  <div className="filter-dropdown-content">
                    {['Semua', 'Ongoing', 'Completed', 'Hiatus'].map(s => (
                      <button 
                        key={s} 
                        className={`dropdown-opt ${activeStatus === s ? 'selected' : ''}`}
                        onClick={() => { setActiveStatus(s); setOpenDropdown(null); }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Type Dropdown */}
              <div className="filter-dropdown-item">
                <button 
                  className={`filter-dropdown-btn ${openDropdown === 'type' ? 'active' : ''}`}
                  onClick={() => toggleDropdown('type')}
                >
                  Type: {activeType} <ChevronDown size={14} />
                </button>
                {openDropdown === 'type' && (
                  <div className="filter-dropdown-content">
                    {['Semua', 'Manhwa', 'Manhua', 'Manga'].map(t => (
                      <button 
                        key={t} 
                        className={`dropdown-opt ${activeType === t ? 'selected' : ''}`}
                        onClick={() => { setActiveType(t); setOpenDropdown(null); }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Dropdown */}
              <div className="filter-dropdown-item">
                <button 
                  className={`filter-dropdown-btn ${openDropdown === 'order' ? 'active' : ''}`}
                  onClick={() => toggleDropdown('order')}
                >
                  Order By: {activeOrder} <ChevronDown size={14} />
                </button>
                {openDropdown === 'order' && (
                  <div className="filter-dropdown-content">
                    {['Populer', 'Terbaru', 'Nama (A-Z)'].map(o => (
                      <button 
                        key={o} 
                        className={`dropdown-opt ${activeOrder === o ? 'selected' : ''}`}
                        onClick={() => { setActiveOrder(o); setOpenDropdown(null); }}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <button className="btn-filter-reset" onClick={() => {
              setActiveGenres([]);
              setActiveType('Semua');
              setActiveStatus('Semua');
              setActiveOrder('Terbaru');
              setSearchQuery('');
            }}>
              <X size={14} /> Reset Filter
            </button>
          </div>
        )}

        {/* Results */}
        <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-muted)' }}>
          {loading ? 'Memuat data...' : `${filteredSeries.length} hasil ditemukan`}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <div className="spinner"></div>
          </div>
        ) : filteredSeries.length > 0 ? (
          <div className="manga-grid">
            {filteredSeries.map((s, idx) => (
              <SeriesCard key={`${s._id || s.id}-${idx}`} series={s} />
            ))}
          </div>
        ) : (
          <div className="empty-state">Tidak ada hasil yang ditemukan.</div>
        )}
      </div>
    </div>
  );
};

export default Explore;
