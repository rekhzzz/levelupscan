import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    // Fungsi untuk mencatat posisi scroll terakhir ke sessionStorage
    const handleScroll = () => {
      const scrollData = JSON.parse(sessionStorage.getItem('scrollPositions') || '{}');
      scrollData[pathname] = window.scrollY;
      sessionStorage.setItem('scrollPositions', JSON.stringify(scrollData));
    };

    // Debounce scroll event biar gak terlalu berat
    let timeoutId;
    const debouncedScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleScroll, 150);
    };

    window.addEventListener('scroll', debouncedScroll);
    return () => {
      window.removeEventListener('scroll', debouncedScroll);
      clearTimeout(timeoutId);
    };
  }, [pathname]);

  useEffect(() => {
    // Ambil posisi yang tersimpan di sessionStorage
    const scrollData = JSON.parse(sessionStorage.getItem('scrollPositions') || '{}');
    const targetScroll = scrollData[pathname] || 0;

    if (navType === 'PUSH') {
      // Jika navigasi ke halaman baru, paksa ke atas dan reset storage untuk halaman itu
      window.scrollTo(0, 0);
      scrollData[pathname] = 0;
      sessionStorage.setItem('scrollPositions', JSON.stringify(scrollData));
    } else {
      // Untuk POP (Back) atau Refresh, restore posisi terakhir
      const restore = () => {
        if (Math.abs(window.scrollY - targetScroll) > 10) {
          window.scrollTo(0, targetScroll);
        }
      };

      restore();

      // Observer untuk nunggu konten loading (biar halaman cukup tinggi buat di-scroll)
      const observer = new ResizeObserver(() => {
        if (document.documentElement.scrollHeight >= targetScroll) {
          restore();
        }
      });

      observer.observe(document.documentElement);
      
      const timeoutId = setTimeout(() => {
        restore();
        observer.disconnect(); // Matikan observer setelah 1 detik biar nggak ganggu pas keyboard HP muncul
      }, 1000);

      return () => {
        observer.disconnect();
        clearTimeout(timeoutId);
      };
    }
  }, [pathname, navType]);

  return null;
};

export default ScrollToTop;
