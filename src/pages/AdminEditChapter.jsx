import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, ArrowLeft, Save, Trash2 } from 'lucide-react';

const AdminEditChapter = () => {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    number: 1, title: '', thumbnail: '', images: ''
  });
  const [seriesId, setSeriesId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/series/chapters/${chapterId}`)
      .then(res => res.json())
      .then(data => {
        setFormData({
          number: data.number || 1,
          title: data.title || '',
          thumbnail: data.thumbnail || '',
          images: (data.images || []).join('\n')
        });
        setSeriesId(data.series?._id || data.series || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [chapterId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const imagesArray = formData.images.split('\n').filter(url => url.trim() !== '');
    const res = await authFetch(`/api/series/chapters/${chapterId}`, {
      method: 'PUT',
      body: JSON.stringify({ ...formData, images: imagesArray })
    });
    if (res.ok) {
      alert('Chapter berhasil diperbarui!');
      navigate(`/series/${seriesId}`);
    } else {
      const d = await res.json();
      alert(d.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Yakin hapus chapter ini?')) return;
    const res = await authFetch(`/api/series/chapters/${chapterId}`, { method: 'DELETE' });
    if (res.ok) {
      alert('Chapter dihapus.');
      navigate(`/series/${seriesId}`);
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
              <h1 style={{ fontSize: 24, fontWeight: 900 }}>Edit Chapter</h1>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc262620', color: '#f87171', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
                  <Trash2 size={14} /> Hapus Chapter
                </button>
                <Link to="/admin" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ArrowLeft size={14} /> Kembali
                </Link>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: 24, borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Nomor Chapter</label>
                  <input type="number" required value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Judul Chapter (Opsional)</label>
                  <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input value={formData.thumbnail} onChange={e => setFormData({...formData, thumbnail: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Image URLs (Satu URL per baris)</label>
                <textarea required rows={12} value={formData.images} onChange={e => setFormData({...formData, images: e.target.value})} />
              </div>
              <div style={{ textAlign: 'right' }}>
                <button type="submit" className="btn-accent" style={{ padding: '12px 32px' }}>
                  <Save size={16} /> Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEditChapter;
