import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, ArrowLeft, Save, Trash2, Edit } from 'lucide-react';

const AdminEditSeries = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    title: '', altTitle: '', type: 'Manhwa', status: 'Ongoing',
    author: '', rating: 0, synopsis: '', genres: '', cover: ''
  });
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSeriesDetail = async () => {
    try {
      const res = await fetch(`/api/series/${id}`);
      const data = await res.json();
      setFormData({
        title: data.title || '',
        altTitle: data.altTitle || '',
        type: data.type || 'Manhwa',
        status: data.status || 'Ongoing',
        author: data.author || '',
        rating: data.rating || 0,
        synopsis: data.synopsis || '',
        genres: (data.genres || []).join(', '),
        cover: data.cover || ''
      });
      setChapters(data.chapters || []);
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeriesDetail();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const genresArray = formData.genres.split(',').map(g => g.trim()).filter(Boolean);
    const res = await authFetch(`/api/series/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...formData, genres: genresArray })
    });
    if (res.ok) {
      alert('Series berhasil diperbarui!');
    } else {
      const d = await res.json();
      alert(d.message);
    }
  };

  const handleDeleteSeries = async () => {
    if (!confirm('Yakin hapus series ini beserta semua chapter-nya?')) return;
    const res = await authFetch(`/api/series/${id}`, { method: 'DELETE' });
    if (res.ok) {
      alert('Series dihapus.');
      navigate('/admin');
    }
  };

  const handleDeleteChapter = async (chapterId) => {
    if (!confirm('Yakin hapus chapter ini?')) return;
    const res = await authFetch(`/api/series/chapters/${chapterId}`, { method: 'DELETE' });
    if (res.ok) {
      fetchSeriesDetail(); // Refresh data chapter
    } else {
      const d = await res.json();
      alert(d.message);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="admin-layout">
          <div className="admin-sidebar">
            <Link to="/admin"><LayoutDashboard size={18} /> Dashboard</Link>
            <Link to="/admin/add-series"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={{ fontSize: 24, fontWeight: 900 }}>Edit Series</h1>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleDeleteSeries} style={{ padding: '8px 16px', background: '#dc262620', color: '#f87171', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
                  <Trash2 size={14} /> Hapus Series
                </button>
                <Link to="/admin" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ArrowLeft size={14} /> Kembali
                </Link>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: 24, borderRadius: 'var(--radius)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 32 }}>
              <div className="form-group">
                <label>Judul Utama</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Judul Alternatif</label>
                <input value={formData.altTitle} onChange={e => setFormData({...formData, altTitle: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Tipe</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="Manhwa">Manhwa</option>
                  <option value="Manhua">Manhua</option>
                  <option value="Manga">Manga</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Hiatus">Hiatus</option>
                </select>
              </div>
              <div className="form-group">
                <label>Penulis</label>
                <input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Rating (0-5)</label>
                <input type="number" step="0.1" value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Cover Image URL</label>
                <input required value={formData.cover} onChange={e => setFormData({...formData, cover: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Genre (pisahkan dengan koma)</label>
                <input value={formData.genres} onChange={e => setFormData({...formData, genres: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Sinopsis</label>
                <textarea rows={5} value={formData.synopsis} onChange={e => setFormData({...formData, synopsis: e.target.value})} />
              </div>
              <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                <button type="submit" className="btn-accent" style={{ padding: '12px 32px' }}>
                  <Save size={16} /> Simpan Perubahan
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
               <h2 style={{ fontSize: 18, fontWeight: 800 }}>Kelola Chapter</h2>
               <Link to="/admin/add-chapter" className="btn-accent" style={{ padding: '8px 16px', fontSize: 13, gap: 6 }}>
                 <Plus size={14} /> Tambah Chapter
               </Link>
            </div>

            <div className="series-table">
              {chapters.length > 0 ? chapters.sort((a,b) => b.number - a.number).map(ch => (
                <div key={ch._id || ch.id} className="series-table-row">
                  <div className="series-table-left">
                    <img src={ch.thumbnail || formData.cover} alt={`Chapter ${ch.number}`} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '4px' }} />
                    <div>
                      <div className="title">Chapter {ch.number}</div>
                      <div className="meta">{ch.title || 'Tidak ada judul spesifik'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/admin/edit-chapter/${ch._id}`} style={{ padding: 8, borderRadius: 6, background: 'var(--bg-secondary)', display: 'flex', color: 'var(--text-primary)' }} title="Edit">
                      <Edit size={16} />
                    </Link>
                    <button onClick={() => handleDeleteChapter(ch._id)} style={{ padding: 8, borderRadius: 6, background: '#dc262620', color: '#f87171', border: 'none', cursor: 'pointer', display: 'flex' }} title="Hapus">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )) : (
                <div className="empty-state">Belum ada chapter.</div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEditSeries;
