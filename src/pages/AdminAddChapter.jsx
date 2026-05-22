import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, ArrowLeft, Save } from 'lucide-react';

const AdminAddChapter = () => {
  const { authFetch } = useAuth();
  const [series, setSeries] = useState([]);
  const [formData, setFormData] = useState({
    seriesId: '', number: 1, title: '', thumbnail: '', images: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/series')
      .then(res => res.json())
      .then(data => {
        setSeries(data);
        if (data.length > 0) setFormData(prev => ({ ...prev, seriesId: data[0]._id }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const imagesArray = formData.images.split('\n').filter(url => url.trim() !== '');
    try {
      const response = await authFetch(`/api/series/${formData.seriesId}/chapters`, {
        method: 'POST',
        body: JSON.stringify({
          number: formData.number,
          title: formData.title,
          thumbnail: formData.thumbnail,
          images: imagesArray
        })
      });
      if (response.ok) {
        alert('Chapter berhasil ditambahkan!');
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
            <Link to="/admin/add-series"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter" className="active"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h1 style={{ fontSize: 24, fontWeight: 900 }}>Tambah Chapter Baru</h1>
              <Link to="/admin" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={14} /> Kembali
              </Link>
            </div>

            <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: 24, borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label>Pilih Seri</label>
                <select required value={formData.seriesId} onChange={e => setFormData({...formData, seriesId: e.target.value})}>
                  {series.map(s => (
                    <option key={s._id} value={s._id}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Nomor Chapter</label>
                  <input type="number" required value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Judul Chapter (Opsional)</label>
                  <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Contoh: Sang Raja Reinkarnasi" />
                </div>
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input value={formData.thumbnail} onChange={e => setFormData({...formData, thumbnail: e.target.value})} placeholder="https://image-link.jpg" />
                <div className="form-hint">Thumbnail muncul di daftar chapter (rasio 16:9 disarankan).</div>
              </div>
              <div className="form-group">
                <label>Image URLs (Satu URL per baris)</label>
                <textarea required rows={10} value={formData.images} onChange={e => setFormData({...formData, images: e.target.value})} placeholder={"https://image-link-1.jpg\nhttps://image-link-2.jpg\n..."} />
                <div className="form-hint">Paste daftar URL gambar manhwa di sini, satu per baris.</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <button type="submit" className="btn-accent" style={{ padding: '12px 32px' }}>
                  <Save size={16} /> Simpan Chapter
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAddChapter;
