import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, X, Home, Compass, Bookmark, LogIn, LogOut, User, Settings } from 'lucide-react';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchInputRef = useRef(null);
  const userMenuRef = useRef(null);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close search and user menu when navigating
  useEffect(() => {
    setSearchOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus input when search opens
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Blur the input to hide mobile keyboard
      if (searchInputRef.current) {
        searchInputRef.current.blur();
      } else {
        // Fallback for desktop search which doesn't use the ref directly
        e.target.querySelector('input')?.blur();
      }
      
      navigate(`/explore?search=${searchQuery}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="navbar-logo">
            <img src="https://i.ibb.co.com/v63xmx4Q/20260420-102509.webp" alt="LevelUpScan Logo" className="navbar-logo-image" />
          </Link>

          <div className="navbar-links">
            <Link to="/">Beranda</Link>
            <Link to="/explore">Jelajahi</Link>
            <Link to="/bookmarks">Bookmark</Link>
            <Link to="/profile">Profil</Link>
          </div>

          <div className="navbar-actions">
            <form className="navbar-search" onSubmit={handleSearch}>
              <Search />
              <input
                type="search"
                inputMode="search"
                placeholder="Cari manhwa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            {/* Mobile search icon */}
            <button
              className="navbar-search-btn"
              onClick={() => setSearchOpen(true)}
              title="Cari"
            >
              <Search size={20} />
            </button>

            {user ? (
              <div className="navbar-user-info" ref={userMenuRef}>
                <button 
                  className="navbar-user-avatar-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  title="Profil"
                >
                  <img 
                    src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=8b5cf6&color=fff&bold=true`} 
                    alt={user.username} 
                    className="navbar-avatar"
                  />
                </button>
                
                {userMenuOpen && (
                  <div className="navbar-user-dropdown">
                    <div className="navbar-user-dropdown-header">
                      <span className="navbar-user-dropdown-name">{user.username}</span>
                    </div>
                    {isAdmin && (
                      <Link to="/admin" className="navbar-user-dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <User size={16} /> Panel Admin
                      </Link>
                    )}
                    <Link to="/profile" className="navbar-user-dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <Settings size={16} /> Pengaturan Profil
                    </Link>
                    <button className="navbar-user-dropdown-item text-danger" onClick={handleLogout}>
                      <LogOut size={16} /> Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-accent" style={{ padding: '6px 16px', fontSize: 13 }}>
                <LogIn size={14} /> Masuk
              </Link>
            )}
          </div>

          {/* Expandable search overlay - mobile */}
          <div className={`navbar-search-overlay ${searchOpen ? 'open' : ''}`}>
            <form onSubmit={handleSearch} className="navbar-search-overlay-form">
              <Search size={20} className="navbar-search-overlay-icon" />
              <input
                ref={searchInputRef}
                type="search"
                inputMode="search"
                placeholder="Cari judul manhwa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="navbar-search-overlay-close"
                onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
              >
                <X size={20} />
              </button>
            </form>
          </div>
        </div>
      </nav>

      {/* Bottom Navigation Bar - Mobile Only */}
      <nav className="bottom-nav">
        <Link to="/" className={`bottom-nav-item ${isActive('/') ? 'active' : ''}`}>
          <Home size={22} />
          <span>Beranda</span>
        </Link>
        <Link to="/explore" className={`bottom-nav-item ${isActive('/explore') ? 'active' : ''}`}>
          <Compass size={22} />
          <span>Jelajahi</span>
        </Link>
        <Link to="/bookmarks" className={`bottom-nav-item ${isActive('/bookmarks') ? 'active' : ''}`}>
          <Bookmark size={22} />
          <span>Bookmark</span>
        </Link>
        {user ? (
          <Link to="/profile" className={`bottom-nav-item ${isActive('/profile') ? 'active' : ''}`}>
            <User size={22} />
            <span>Profil</span>
          </Link>
        ) : (
          <Link to="/login" className={`bottom-nav-item ${isActive('/login') ? 'active' : ''}`}>
            <LogIn size={22} />
            <span>Masuk</span>
          </Link>
        )}
      </nav>
    </>
  );
};

export default Navbar;
