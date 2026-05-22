import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SeriesCard from '../components/SeriesCard';
import { Bookmark } from 'lucide-react';

const Bookmarks = () => {
  const { user, token } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    fetch('/api/bookmarks', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setBookmarks(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) return (
    <div className="page">
      <div className="container text-center" style={{ paddingTop: 80 }}>
        <Bookmark size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Login untuk melihat Bookmark</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Kamu perlu login untuk menyimpan dan melihat daftar bookmark.</p>
        <a href="/login" className="btn-accent" style={{ display: 'inline-flex', marginTop: 20 }}>Masuk Sekarang</a>
      </div>
    </div>
  );

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="section-header">
          <div className="section-title">Bookmark Saya</div>
        </div>
        {bookmarks.length > 0 ? (
          <div className="manga-grid">
            {bookmarks.map(s => <SeriesCard key={s._id} series={s} />)}
          </div>
        ) : (
          <div className="empty-state">
            <Bookmark size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
            <p>Belum ada series di bookmark kamu.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
