import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Plus, FileText, Users, Settings, Shield, ShieldOff, Trash2 } from 'lucide-react';

const AdminUsers = () => {
  const { authFetch } = useAuth();
  const [users, setUsers] = useState([]);

  const fetchUsers = () => {
    authFetch('/api/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(() => {});
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`Ubah role ke "${newRole}"?`)) return;
    const res = await authFetch(`/api/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role: newRole })
    });
    if (res.ok) fetchUsers();
    else { const d = await res.json(); alert(d.message); }
  };

  const deleteUser = async (userId) => {
    if (!confirm('Yakin hapus user ini?')) return;
    const res = await authFetch(`/api/users/${userId}`, { method: 'DELETE' });
    if (res.ok) fetchUsers();
    else { const d = await res.json(); alert(d.message); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="admin-layout">
          <div className="admin-sidebar">
            <Link to="/admin"><LayoutDashboard size={18} /> Dashboard</Link>
            <Link to="/admin/add-series"><Plus size={18} /> Tambah Seri</Link>
            <Link to="/admin/add-chapter"><FileText size={18} /> Tambah Chapter</Link>
            <Link to="/admin/users" className="active"><Users size={18} /> Kelola User</Link>
            <Link to="/admin/settings"><Settings size={18} /> Pengaturan</Link>
          </div>

          <div className="admin-content">
            <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 24 }}>Kelola User</h1>

            <div className="series-table">
              {users.map(u => (
                <div key={u._id} className="series-table-row">
                  <div className="series-table-left">
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, flexShrink: 0 }}>
                      {u.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="title">{u.username}</div>
                      <div className="meta">{u.email} • {u.role}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => toggleRole(u._id, u.role)} style={{ padding: 8, borderRadius: 6, background: u.role === 'admin' ? '#f59e0b20' : '#10b98120', color: u.role === 'admin' ? '#f59e0b' : '#10b981', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700 }}>
                      {u.role === 'admin' ? <><ShieldOff size={14} /> Cabut Admin</> : <><Shield size={14} /> Jadikan Admin</>}
                    </button>
                    <button onClick={() => deleteUser(u._id)} style={{ padding: 8, borderRadius: 6, background: '#dc262620', color: '#f87171', border: 'none', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {users.length === 0 && <div className="empty-state">Belum ada user terdaftar.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
