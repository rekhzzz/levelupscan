import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, Save, Eye } from 'lucide-react';

const AdminSettings = () => {
  const { authFetch } = useAuth();
  const [seriesList, setSeriesList] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customImage, setCustomImage] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [preview, setPreview] = useState(null);
  const [savedHero, setSavedHero] = useState(false);
  const [savedAnnouncement, setSavedAnnouncement] = useState(false);

  useEffect(() => {
    // Fetch all series for dropdown
    fetch('/api/series')
      .then(res => res.json())
      .then(data => setSeriesList(data))
      .catch(() => {});

    // Fetch current hero setting
    fetch('/api/settings/hero')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setSelectedSeries(data.seriesId || '');
          setCustomTitle(data.customTitle || '');
          setCustomDesc(data.customDescription || '');
          setCustomImage(data.customImage || '');
          if (data.series) setPreview(data.series);
        }
      })
      .catch(() => {});

    // Fetch announcement
    fetch('/api/settings/announcement')
      .then(res => res.json())
      .then(data => setAnnouncement(data?.text || ''))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedSeries) {
      const found = seriesList.find(s => s._id === selectedSeries);
      if (found) setPreview(found);
    } else {
      setPreview(null);
    }
  }, [selectedSeries, seriesList]);

  const handleSave = async () => {
    const res = await authFetch('/api/settings/hero', {
      method: 'PUT',
      body: JSON.stringify({
        seriesId: selectedSeries,
        customTitle,
        customDescription: customDesc,
        customImage
      })
    });
    if (res.ok) {
      setSavedHero(true);
      setTimeout(() => setSavedHero(false), 3000);
    }
  };

  const handleSaveAnnouncement = async () => {
    const res = await authFetch('/api/settings/announcement', {
      method: 'PUT',
      body: JSON.stringify({ text: announcement })
    });
    if (res.ok) {
      setSavedAnnouncement(true);
      setTimeout(() => setSavedAnnouncement(false), 3000);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="admin-layout">
          <div className="admin-sidebar">
            <Link to="/admin"><LayoutDashboard size={18} /> Dashboard</Link>
            <Link to="/admin/add-series"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings" className="active"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 24 }}>Pengaturan Hero Banner</h1>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24 }}>
              <div className="form-group">
                <label>Pilih Series untuk Hero Banner</label>
                <select value={selectedSeries} onChange={e => setSelectedSeries(e.target.value)}>
                  <option value="">-- Pilih Series --</option>
                  {seriesList.map(s => (
                    <option key={s._id} value={s._id}>{s.title}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Custom Title (kosongkan untuk pakai judul series)</label>
                <input value={customTitle} onChange={e => setCustomTitle(e.target.value)} placeholder="Contoh: Rekomendasi Minggu Ini!" />
              </div>

              <div className="form-group">
                <label>Custom Deskripsi (kosongkan untuk pakai sinopsis)</label>
                <textarea rows={3} value={customDesc} onChange={e => setCustomDesc(e.target.value)} placeholder="Deskripsi singkat..." />
              </div>

              <div className="form-group">
                <label>Custom Image URL (kosongkan untuk pakai cover series)</label>
                <input value={customImage} onChange={e => setCustomImage(e.target.value)} placeholder="https://contoh.com/banner-landscape.jpg" />
                <div className="form-hint" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Disarankan menggunakan gambar landscape/memanjang horizontal agar tidak terpotong.</div>
              </div>

              {/* Preview */}
              {preview && (
                <div style={{ marginTop: 24, marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                    <Eye size={14} /> PREVIEW
                  </div>
                  <div className="hero" style={{ maxHeight: 200 }}>
                    <img src={customImage || preview.cover} alt="Preview" />
                    <div className="hero-overlay"></div>
                    <div className="hero-content">
                      <h1 style={{ fontSize: 20 }}>{customTitle || preview.title}</h1>
                      <p style={{ fontSize: 12 }}>{customDesc || preview.synopsis?.substring(0, 120) || ''}</p>
                    </div>
                  </div>
                </div>
              )}

              <button onClick={handleSave} className="btn-accent" style={{ padding: '12px 32px' }}>
                <Save size={16} /> {savedHero ? '✓ Tersimpan!' : 'Simpan Hero Banner'}
              </button>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginTop: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>Pengumuman Admin (Sidebar)</h2>
              <div className="form-group">
                <label>Teks Pengumuman</label>
                <textarea 
                  rows={4} 
                  value={announcement} 
                  onChange={e => setAnnouncement(e.target.value)} 
                  placeholder="Isi pengumuman untuk ditampilkan di sidebar..." 
                />
              </div>
              <button onClick={handleSaveAnnouncement} className="btn-accent" style={{ padding: '12px 32px' }}>
                <Save size={16} /> {savedAnnouncement ? '✓ Tersimpan!' : 'Simpan Pengumuman'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
