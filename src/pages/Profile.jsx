import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Lock, Upload, Save, AlertCircle, CheckCircle2 } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    setError('');
    setMessage('');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Ukuran file maksimal 2MB');
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
      setMessage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Validations
    if (passwords.newPassword && passwords.newPassword.length < 6) {
      return setError('Password baru minimal 6 karakter.');
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setError('Konfirmasi password tidak cocok.');
    }
    if (passwords.newPassword && !passwords.oldPassword) {
      return setError('Masukkan password lama untuk menyimpan.');
    }

    try {
      setLoading(true);
      const formData = new FormData();
      if (avatarFile) formData.append('avatar', avatarFile);
      if (passwords.oldPassword) formData.append('oldPassword', passwords.oldPassword);
      if (passwords.newPassword) formData.append('newPassword', passwords.newPassword);

      const res = await updateProfile(formData);
      setMessage(res.message || 'Profil berhasil diperbarui!');
      
      // Cleanup passwords
      setPasswords({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      // Cleanup file selection
      setAvatarFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
    } catch (err) {
      setError(err.message || 'Gagal menyimpan profil');
    } finally {
      setLoading(false);
    }
  };

  const getProfileAvatar = () => {
    if (avatarPreview) return avatarPreview;
    if (user?.avatar) return user.avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'User')}&background=8b5cf6&color=fff&bold=true&size=150`;
  };

  return (
    <div className="page container">
      <div className="section-header">
        <h1 className="section-title"><User className="accent" /> Pengaturan Profil</h1>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="widget" style={{ padding: '32px 24px' }}>
          
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '14px', fontWeight: '500' }}>
              <AlertCircle size={18} /> {error}
            </div>
          )}
          
          {message && (
            <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '12px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '14px', fontWeight: '500' }}>
              <CheckCircle2 size={18} /> {message}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Avatar Section */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                <img 
                  src={getProfileAvatar()}
                  alt="Profile Avatar" 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent)' }}
                />
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ position: 'absolute', bottom: '0', right: '0', background: 'var(--accent)', color: 'white', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
                  title="Ganti Avatar"
                >
                  <Upload size={18} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '4px' }}>{user?.username}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{user?.email}</p>
                <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '12px' }}>Maksimal ukuran file: 2MB</small>
              </div>
            </div>

            <hr style={{ border: 'none', height: '1px', background: 'var(--border)' }} />

            {/* Password Section */}
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock size={18} className="accent" /> Ganti Kata Sandi
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="input-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Kata Sandi Saat Ini</label>
                  <input 
                    type="password" 
                    name="oldPassword"
                    value={passwords.oldPassword} 
                    onChange={handlePasswordChange}
                    placeholder="Kosongkan jika tidak ingin ganti sandi"
                  />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="input-group">
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Kata Sandi Baru</label>
                    <input 
                      type="password" 
                      name="newPassword"
                      value={passwords.newPassword} 
                      onChange={handlePasswordChange}
                      placeholder="Password baru"
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Konfirmasi Kata Sandi Baru</label>
                    <input 
                      type="password" 
                      name="confirmPassword"
                      value={passwords.confirmPassword} 
                      onChange={handlePasswordChange}
                      placeholder="Ulangi password baru"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button 
                type="submit" 
                className="btn-accent" 
                disabled={loading}
                style={{ opacity: loading ? 0.7 : 1, width: '100%', justifyContent: 'center' }}
              >
                {loading ? 'Menyimpan...' : <><Save size={18} /> Simpan Perubahan</>}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
