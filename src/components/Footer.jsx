import { Link } from 'react-router-dom';
import { Mail, Info, Globe, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="navbar-logo" style={{ marginBottom: 12 }}>
              <img src="https://i.ibb.co.com/v63xmx4Q/20260420-102509.webp" alt="LevelUpScan Logo" className="navbar-logo-image" />
            </Link>
            <p>
              LevelUpScan adalah platform baca manhwa dan manhua bahasa Indonesia terlengkap
              dengan kualitas gambar terbaik. Nikmati ribuan judul terbaru setiap hari.
            </p>
            <div className="footer-social">
              <a href="#"><Mail size={16} /></a>
              <a href="#"><Info size={16} /></a>
              <a href="#"><Globe size={16} /></a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Navigasi</h3>
            <Link to="/">Beranda</Link>
            <Link to="/explore">Daftar Komik</Link>
            <Link to="/explore">Bookmark</Link>
            <Link to="/explore">Riwayat</Link>
          </div>

          <div className="footer-col">
            <h3>Dukungan</h3>
            <a href="#">DMCA</a>
            <a href="#">Syarat & Ketentuan</a>
            <a href="#">Kebijakan Privasi</a>
            <a href="#">Hubungi Kami</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2024 LevelUpScan. All rights reserved.</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            Made with <Heart size={12} fill="#ef4444" stroke="#ef4444" /> for the Manhwa Community.
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
