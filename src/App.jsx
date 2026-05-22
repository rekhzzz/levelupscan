import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

// Public Pages
import Home from './pages/Home.jsx';
import SeriesDetail from './pages/SeriesDetail.jsx';
import Reader from './pages/Reader.jsx';
import Explore from './pages/Explore.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import Profile from './pages/Profile.jsx';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminAddSeries from './pages/AdminAddSeries.jsx';
import AdminAddChapter from './pages/AdminAddChapter.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminSettings from './pages/AdminSettings.jsx';
import AdminEditSeries from './pages/AdminEditSeries.jsx';
import AdminEditChapter from './pages/AdminEditChapter.jsx';

// Protected Route wrapper
function UserRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (!isAdmin) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/series/:slug" element={<SeriesDetail />} />
      <Route path="/reader/:seriesSlug/:chapterSlug" element={<Reader />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/bookmarks" element={<Bookmarks />} />
      <Route path="/profile" element={<UserRoute><Profile /></UserRoute>} />

      {/* Admin (Protected) */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/add-series" element={<AdminRoute><AdminAddSeries /></AdminRoute>} />
      <Route path="/admin/add-chapter" element={<AdminRoute><AdminAddChapter /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
      <Route path="/admin/edit-series/:id" element={<AdminRoute><AdminEditSeries /></AdminRoute>} />
      <Route path="/admin/edit-chapter/:chapterId" element={<AdminRoute><AdminEditChapter /></AdminRoute>} />
    </Routes>
  );
}

function App() {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/reader');

  return (
    <AuthProvider>
      <ScrollToTop />
      <div className={isReader ? '' : 'app-container'}>
        {!isReader && <Navbar />}
        <main className={isReader ? '' : 'main-content'}>
          <AppRoutes />
        </main>
        {!isReader && <Footer />}
      </div>
    </AuthProvider>
  );
}

export default App;
