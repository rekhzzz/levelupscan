import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, ArrowLeft, Save } from 'lucide-react';

const AdminAddSeries = () => {
  const { authFetch } = useAuth();
  const [formData, setFormData] = useState({
    title: '', altTitle: '', type: 'Manhwa', status: 'Ongoing',
    author: '', rating: 0, synopsis: '', genres: '', cover: ''
  });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const genresArray = formData.genres.split(',').map(g => g.trim()).filter(Boolean);
    try {
      const response = await authFetch('/api/series', {
        method: 'POST',
        body: JSON.stringify({ ...formData, genres: genresArray })
      });
      if (response.ok) {
        alert('Seri berhasil ditambahkan!');
        navigate('/admin');
      } else {
        const d = await response.json();
        alert(d.message);
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="admin-layout">
          <div className="admin-sidebar">
            <Link to="/admin"><LayoutDashboard size={18} /> Dashboard</Link>
            <Link to="/admin/add-series" className="active"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={{ fontSize: 24, fontWeight: 900 }}>Tambah Seri Baru</h1>
              <Link to="/admin" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={14} /> Kembali
              </Link>
            </div>

            <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: 24, borderRadius: 'var(--radius)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label>Judul Utama</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Contoh: Solo Leveling" />
              </div>
              <div className="form-group">
                <label>Judul Alternatif</label>
                <input value={formData.altTitle} onChange={e => setFormData({...formData, altTitle: e.target.value})} placeholder="Contoh: Aku Sendiri yang Level Up" />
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
                <input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} placeholder="Nama Author" />
              </div>
              <div className="form-group">
                <label>Rating (0-5)</label>
                <input type="number" step="0.1" value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Cover Image URL</label>
                <input required value={formData.cover} onChange={e => setFormData({...formData, cover: e.target.value})} placeholder="https://..." />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Genre (pisahkan dengan koma)</label>
                <input value={formData.genres} onChange={e => setFormData({...formData, genres: e.target.value})} placeholder="Action, Adventure, Fantasy" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Sinopsis</label>
                <textarea rows={5} value={formData.synopsis} onChange={e => setFormData({...formData, synopsis: e.target.value})} placeholder="Ceritakan alur ceritanya..." />
              </div>
              <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                <button type="submit" className="btn-accent" style={{ padding: '12px 32px' }}>
                  <Save size={16} /> Simpan Seri
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAddSeries;
