import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, Database, FileText, LayoutDashboard, ChevronRight, Users, Settings, Edit, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { authFetch } = useAuth();
  const [series, setSeries] = useState([]);

  const fetchSeries = () => {
    fetch('/api/series')
      .then(res => res.json())
      .then(data => setSeries(data))
      .catch(() => {});
  };

  useEffect(() => { fetchSeries(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus series ini beserta semua chapter-nya?')) return;
    const res = await authFetch(`/api/series/${id}`, { method: 'DELETE' });
    if (res.ok) fetchSeries();
    else { const d = await res.json(); alert(d.message); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="admin-layout">
          <div className="admin-sidebar">
            <Link to="/admin" className="active"><LayoutDashboard size={18} /> Dashboard</Link>
            <Link to="/admin/add-series"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Database size={22} style={{ color: 'var(--accent)' }} /> Statistik Konten
            </h1>

            <div className="stat-grid">
              <div className="stat-card">
                <label>Total Seri</label>
                <div className="value">{series.length}</div>
              </div>
              <div className="stat-card">
                <label>Total Chapters</label>
                <div className="value">{series.reduce((acc, s) => acc + (s.chapters?.length || 0), 0)}</div>
              </div>
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Daftar Seri</h2>
            <div className="series-table">
              {series.length > 0 ? series.map(s => (
                <div key={s._id} className="series-table-row">
                  <div className="series-table-left">
                    <img src={s.cover} alt={s.title} />
                    <div>
                      <div className="title">{s.title}</div>
                      <div className="meta">{s.type} • {s.chapters?.length || 0} Chapters</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Link to={`/admin/edit-series/${s._id}`} style={{ padding: 8, borderRadius: 6, background: 'var(--bg-secondary)', display: 'flex' }} title="Edit">
                      <Edit size={16} />
                    </Link>
                    <button onClick={() => handleDelete(s._id)} style={{ padding: 8, borderRadius: 6, background: '#dc262620', color: '#f87171', border: 'none', cursor: 'pointer', display: 'flex' }} title="Hapus">
                      <Trash2 size={16} />
                    </button>
                    <Link to={`/series/${s._id}`} style={{ padding: 8, borderRadius: 6, display: 'flex' }}>
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              )) : (
                <div className="empty-state">Belum ada seri. Tambahkan seri baru.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
