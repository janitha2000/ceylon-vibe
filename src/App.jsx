import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import VisitorView from './components/VisitorView';
import UserView from './components/UserView';
import BusinessView from './components/BusinessView';
import AdminView from './components/AdminView';
import AuthModal from './components/AuthModal';
import { initDb, getCurrentUser } from './data/mockDb';

function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('visitor-home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  useEffect(() => {
    initDb();
    const activeUser = getCurrentUser();
    if (activeUser) {
      setUser(activeUser);
      redirectByRole(activeUser.role);
    }
  }, []);

  // Sync if user changes via quick-switcher
  useEffect(() => {
    const checkUserInterval = setInterval(() => {
      const activeUser = getCurrentUser();
      if (JSON.stringify(activeUser) !== JSON.stringify(user)) {
        setUser(activeUser);
        if (activeUser) {
          redirectByRole(activeUser.role);
        } else {
          setCurrentView('visitor-home');
        }
      }
    }, 1000);
    return () => clearInterval(checkUserInterval);
  }, [user]);

  // Central role → view mapper
  const redirectByRole = (role) => {
    switch (role) {
      case 'admin':    setCurrentView('admin-dashboard');    break;
      case 'business': setCurrentView('business-dashboard'); break;
      case 'user':     setCurrentView('user-profile');       break;
      default:         setCurrentView('visitor-home');
    }
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    redirectByRole(loggedInUser.role);
    setShowAuthModal(false);
  };

  // Route guard — user load වෙනකන් wait, wrong role redirect
  const renderView = () => {
    if (currentView === 'user-profile') {
      if (!user) return null;
      if (user.role !== 'user') {
        setCurrentView('visitor-home');
        return null;
      }
      return (
        <UserView
          user={user}
          setUser={setUser}
          onNavigateToExplore={() => setCurrentView('visitor-home')}
        />
      );
    }

    if (currentView === 'business-dashboard') {
      if (!user) return null;
      if (user.role !== 'business') {
        setCurrentView('visitor-home');
        return null;
      }
      return <BusinessView user={user} />;
    }

    if (currentView === 'admin-dashboard') {
      if (!user) return null;
      if (user.role !== 'admin') {
        setCurrentView('visitor-home');
        return null;
      }
      return <AdminView />;
    }

    if (currentView === 'attractions') {
      return (
        <VisitorView
          viewType="attractions"
          user={user}
          onOpenAuth={handleOpenAuth}
        />
      );
    }

    // Default: visitor-home
    return (
      <VisitorView
        viewType="home"
        user={user}
        onOpenAuth={handleOpenAuth}
      />
    );
  };

  return (
    <div className="app-container">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={user}
        setUser={setUser}
        onOpenAuth={handleOpenAuth}
      />

      <main className="main-content">
        {renderView()}
      </main>

      <footer style={{
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--glass-border)',
        padding: '24px 16px',
        textAlign: 'center',
        marginTop: 'auto',
        fontSize: '0.875rem',
        color: 'var(--text-secondary)'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div><strong>Ceylon Vibe</strong> - Premium Sri Lanka Travel &amp; Business Directories</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Ceylon Vibe. All rights reserved.
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        initialMode={authMode}
      />
    </div>
  );
}

export default App;