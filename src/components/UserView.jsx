import { useState, useEffect } from 'react';
import { Heart, Settings, MapPin, Calendar, Star, Check } from 'lucide-react';
import { 
  getDb,
  setDb,
  setCurrentUser,
  getBusinesses,
  getEvents,
  getPromotions,
  getFavorites,
  toggleFavorite,
  getCategories,
  STORAGE
} from '../data/mockDb';

export default function UserView({ user, setUser, onNavigateToExplore }) {
  const [activeSubTab, setActiveSubTab] = useState('favorites'); // 'favorites', 'profile'
  
  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [selectedPrefs, setSelectedPrefs] = useState(user?.preferences || []);
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Loaded Favorites
  const [favBusinesses, setFavBusinesses] = useState([]);
  const [favEvents, setFavEvents] = useState([]);
  const [activePromotions, setActivePromotions] = useState([]);
  const categories = getCategories();

  useEffect(() => {
    if (user) {
      const favs = getFavorites(user.id);
      const allBiz = getBusinesses();
      const allEv = getEvents();
      const promos = getPromotions().filter(
        p => p.status === 'approved'
      );

      setActivePromotions(promos);
      setFavBusinesses(allBiz.filter(b => favs.businesses?.includes(b.id)));
      setFavEvents(allEv.filter(e => favs.events?.includes(e.id)));
    }
  }, [user]);

  const handleRemoveFavorite = (type, itemId) => {
    const updated = toggleFavorite(user.id, type, itemId);
    const allBiz = getBusinesses();
    const allEv = getEvents();

    setFavBusinesses(allBiz.filter(b => updated.businesses?.includes(b.id)));
    setFavEvents(allEv.filter(e => updated.events?.includes(e.id)));
  };

  const handlePrefToggle = (cat) => {
    if (selectedPrefs.includes(cat)) {
      setSelectedPrefs(selectedPrefs.filter(p => p !== cat));
    } else {
      setSelectedPrefs([...selectedPrefs, cat]);
    }
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!name || !email) {
      setErrorMsg('Name and Email cannot be empty.');
      return;
    }

    const users = getDb(STORAGE.USERS);
    const userIndex = users.findIndex(u => u.id === user.id);
    
    if (userIndex >= 0) {
      const updatedUser = {
        ...users[userIndex],
        name,
        email,
        avatar: avatar || 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
        preferences: selectedPrefs
      };
      
      users[userIndex] = updatedUser;
      setDb(STORAGE.USERS, users);
      setCurrentUser(updatedUser);
      setUser(updatedUser);
      setSuccessMsg('Profile updated successfully!');
    } else {
      setErrorMsg('User not found.');
    }
  };

  return (
    <div>
      <div className="glass-card" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <img 
          src={user?.avatar} 
          alt="Avatar" 
          style={{ width: '80px', height: '80px', borderRadius: '50%', border: '2px solid var(--color-brand-light)', objectFit: 'cover' }} 
        />
        <div>
          <h2>Welcome, {user?.name}!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Traveler Dashboard ({user?.email})</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeSubTab === 'favorites' ? 'active' : ''}`} 
          onClick={() => setActiveSubTab('favorites')}
        >
          <Heart size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Saved Favorites
        </button>
        <button
          className={`tab ${activeSubTab === 'promotions' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('promotions')}
          >
            promotions
          </button>
        <button 
          className={`tab ${activeSubTab === 'profile' ? 'active' : ''}`} 
          onClick={() => setActiveSubTab('profile')}
        >
          <Settings size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Profile Settings
        </button>
      </div>

      {/* Favorites Tab Content */}
      {activeSubTab === 'favorites' && (
        <div>
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '16px' }}>Favorited Businesses & Places</h3>
            {favBusinesses.length === 0 ? (
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px dashed var(--glass-border)', borderRadius: '12px', padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                You have not saved any businesses yet.
                <button className="btn btn-secondary btn-sm" style={{ display: 'block', margin: '12px auto 0 auto' }} onClick={onNavigateToExplore}>
                  Browse Places
                </button>
              </div>
            ) : (
              <div className="grid-3">
                {favBusinesses.map(b => (
                  <div key={b.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: '140px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px' }}>
                      <img src={b.images[0]} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <h4>{b.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 10px 0' }}>
                      <MapPin size={12} />
                      <span>{b.city}, {b.district}</span>
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                        <Star size={14} fill="#fbbf24" color="#fbbf24" />
                        <span>{b.rating}</span>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemoveFavorite('businesses', b.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 style={{ marginBottom: '16px' }}>Interested Events</h3>
            {favEvents.length === 0 ? (
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px dashed var(--glass-border)', borderRadius: '12px', padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                You have not saved any upcoming events yet.
                <button className="btn btn-secondary btn-sm" style={{ display: 'block', margin: '12px auto 0 auto' }} onClick={onNavigateToExplore}>
                  Browse Events
                </button>
              </div>
            ) : (
              <div className="grid-3">
                {favEvents.map(e => (
                  <div key={e.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: '140px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px' }}>
                      <img src={e.banner} alt={e.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <h4>{e.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 10px 0' }}>
                      <Calendar size={12} />
                      <span>{e.date}</span>
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemoveFavorite('events', e.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Promotions Tab Content */}
      {activeSubTab === 'promotions' && (
        <div>
          <h3>Latest promotions</h3>
          <div className="grid-3">
            {activePromotions.map((promo) => (
              <div key={promo.id} className="glass-card">
                <h4>{promo.title}</h4>
                <p>{promo.discount || promo.descount}</p>
                <p>Promo code: {promo.code}</p>
                <p>Valid until: {promo.validity}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeSubTab === 'profile' && (
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px' }}>Update Profile Details</h3>

          {successMsg && (
            <div className="badge badge-approved" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="badge badge-rejected" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Profile Photo</label>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setAvatar(ev.target.result);
                      reader.readAsDataURL(f);
                    }}
                  />
                </div>
                {avatar && (
                  <img 
                    src={avatar} 
                    alt="Profile preview" 
                    style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-brand-light)' }} 
                  />
                )}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>Or paste an image URL below:</p>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Image URL link" 
                value={avatar.startsWith('http') ? avatar : ''} 
                onChange={(e) => setAvatar(e.target.value)}
                style={{ marginTop: '8px' }}
              />
            </div>

            {/* Travel Category Preferences */}
            <div className="form-group">
              <label className="form-label">Travel Interests & Preferences</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px' }}>
                {categories.map(cat => {
                  const isSelected = selectedPrefs.includes(cat);
                  return (
                    <div 
                      key={cat}
                      onClick={() => handlePrefToggle(cat)}
                      style={{ 
                        padding: '8px 16px', 
                        borderRadius: '20px', 
                        border: '1px solid',
                        borderColor: isSelected ? 'var(--color-brand-light)' : 'var(--glass-border)',
                        background: isSelected ? 'rgba(20, 184, 166, 0.1)' : 'transparent',
                        color: isSelected ? 'var(--color-brand-light)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {isSelected && <Check size={14} />}
                      {cat}
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
              Save Settings
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
