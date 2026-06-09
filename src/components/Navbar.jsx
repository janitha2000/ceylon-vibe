import { useState, useEffect } from 'react';
import { Bell, LogOut, X, Menu } from 'lucide-react';
import { setCurrentUser, getNotifications, setDb, STORAGE } from '../data/mockDb';

export default function Navbar({ currentView, setCurrentView, user, setUser, onOpenAuth }) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    if (user) {
      const allNotifs = getNotifications();
      const userNotifs = allNotifs.filter(n => n.userId === user.id);
      setNotifications(userNotifs);
    } else {
      setNotifications([]);
    }
  }, [user, currentView, isNotifOpen]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotifClick = () => {
    setIsNotifOpen(!isNotifOpen);
    if (!isNotifOpen && unreadCount > 0) {
      const allNotifs = getNotifications();
      const updated = allNotifs.map(n => {
        if (n.userId === user.id) {
          return { ...n, read: true };
        }
        return n;
      });
      setDb(STORAGE.NOTIFICATIONS, updated);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    }
  }; 

  const handleNavClick = (view) => {
    setCurrentView(view);
    setIsMenuOpen(false);
  };

  const handleRoleQuickSwitch = (role) => {
    if (role === 'visitor') {
      setCurrentUser(null);
      setUser(null);
      setCurrentView('visitor-home');
    } else if (role === 'user') {
      const mockUser = { 
        id: 'u4', 
        email: 'traveler@lankavibe.com', 
        password: 'traveler123', 
        name: 'Jane Smith (Traveler)', 
        role: 'user', 
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80', 
        status: 'active', 
        preferences: ['High Tea', 'BYOB']
      };
      setCurrentUser(mockUser);
      setUser(mockUser);
      setCurrentView('user-profile'); // ✅ Fixed
    } else if (role === 'business') {
      const mockOwner = { 
        id: 'u2', 
        email: 'owner@ceylontea.com', 
        password: 'owner123', 
        name: 'Nimal Silva', 
        role: 'business', 
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', 
        status: 'active' 
      };
      setCurrentUser(mockOwner);
      setUser(mockOwner);
      setCurrentView('business-dashboard');
    } else if (role === 'admin') {
      const mockAdmin = { 
        id: 'u1', 
        email: 'admin@lankavibe.com', 
        password: 'admin123', 
        name: 'Suresh Perera (Admin)', 
        role: 'admin', 
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', 
        status: 'active' 
      };
      setCurrentUser(mockAdmin);
      setUser(mockAdmin);
      setCurrentView('admin-dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(null);
    setCurrentView('visitor-home');
  };

  return (
    <>
      <nav className={`navbar ${currentView === 'visitor-home' ? 'hero-nav' : ''}`} aria-label="Primary navigation">
        <div className="nav-container">
          <div className="logo-section" onClick={() => handleNavClick('visitor-home')}>
            <img src="/logo.png" alt="Ceylon Vibe logo" className="logo-img" />
            <div>
              <span className="logo-text">Ceylon Vibe</span>
              <div className="logo-subtitle">Explore. Experience. Remember.</div>
            </div>
          </div>

          <button
            className="mobile-menu-button"
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Menu size={24} />
          </button>

          <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
            <button 
              className={`nav-link ${currentView === 'visitor-home' ? 'active' : ''}`} 
              onClick={() => handleNavClick('visitor-home')} 
              aria-current={currentView === 'visitor-home' ? 'page' : undefined}
            >
              Explore
            </button>
            <button 
              className={`nav-link ${currentView === 'attractions' ? 'active' : ''}`} 
              onClick={() => handleNavClick('attractions')} 
              aria-current={currentView === 'attractions' ? 'page' : undefined}
            >
              Attractions
            </button>
            {user && user.role === 'user' && (
              <button 
                className={`nav-link ${currentView === 'user-profile' ? 'active' : ''}`} 
                onClick={() => handleNavClick('user-profile')} 
                aria-current={currentView === 'user-profile' ? 'page' : undefined}
              >
                My Dashboard
              </button>
            )}
            {user && user.role === 'business' && (
              <button 
                className={`nav-link ${currentView === 'business-dashboard' ? 'active' : ''}`} 
                onClick={() => handleNavClick('business-dashboard')} 
                aria-current={currentView === 'business-dashboard' ? 'page' : undefined}
              >
                Business Dashboard
              </button>
            )}
            {user && user.role === 'admin' && (
              <button 
                className={`nav-link ${currentView === 'admin-dashboard' ? 'active' : ''}`} 
                onClick={() => handleNavClick('admin-dashboard')} 
                aria-current={currentView === 'admin-dashboard' ? 'page' : undefined}
              >
                Admin Panel
              </button>
            )}
          </div>

          <div className="nav-actions">
            {/* Quick Role Switcher - Demo Only */}
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '2px 8px', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>TEST ROLE:</span>
              <select 
                value={user ? user.role : 'visitor'} 
                onChange={(e) => handleRoleQuickSwitch(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-brand-light)', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer' }}
              >
                <option value="visitor" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Visitor</option>
                <option value="user" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Traveler</option>
                <option value="business" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Business Owner</option>
                <option value="admin" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Admin</option>
              </select>
            </div>

            {user ? (
              <>
                <div 
                  className="notif-btn-container" 
                  onClick={handleNotifClick} 
                  style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}
                >
                  <Bell size={22} className={unreadCount > 0 ? 'pulse' : ''} />
                  {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img 
                    src={user.avatar} 
                    alt="Avatar" 
                    style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--glass-border)' }} 
                  />
                  <span 
                    style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-secondary)' }} 
                    className="hide-mobile"
                  >
                    {user.name.split(' ')[0]}
                  </span>
                  <button onClick={handleLogout} className="modal-close" title="Sign Out">
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => onOpenAuth('login')}>
                  Sign In
                </button>
                <button className="btn btn-accent btn-sm" onClick={() => onOpenAuth('login')}>
                  Register With Us
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Notification Drawer */}
      <div 
        className={`drawer-overlay ${isNotifOpen ? 'open' : ''}`} 
        onClick={() => setIsNotifOpen(false)}
      ></div>
      <div className={`drawer ${isNotifOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <h3>Notifications</h3>
          <button className="modal-close" onClick={() => setIsNotifOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="drawer-content">
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <Bell size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <div>No notifications yet</div>
            </div>
          ) : (
            notifications.map(n => (
              <div 
                key={n.id} 
                style={{ 
                  padding: '16px', 
                  borderBottom: '1px solid var(--glass-border)',
                  background: n.read ? 'transparent' : 'rgba(20, 184, 166, 0.05)',
                  borderLeft: n.read ? 'none' : '3px solid var(--color-brand-light)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {n.message}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}