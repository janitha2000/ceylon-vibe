import { useCallback, useEffect, useState } from 'react';
import { Send, CreditCard, Shield, Edit3, Trash2, CheckCircle, Clock, XCircle, Eye, Plus } from 'lucide-react';
import { 
  getBusinesses, 
  saveBusiness, 
  getEvents, 
  saveEvent, 
  deleteEvent, 
  getPromotions, 
  savePromotion, 
  getQuickPosts, 
  saveQuickPost, 
  getPackages, 
  savePayment, 
  getPayments, 
  getLocations, 
  getCategories, 
  getDb, 
  STORAGE 
} from '../data/mockDb';

export default function BusinessView({ user }) {
  const [activeSubTab, setActiveSubTab] = useState('dashboard');
  const [business, setBusiness] = useState(null);
  
  // Lists
  const [events, setEvents] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [quickPosts, setQuickPosts] = useState([]);
  const [payments, setPayments] = useState([]);

  // Form states
  const [bizName, setBizName] = useState('');
  const [bizCategory, setBizCategory] = useState('');
  const [bizDesc, setBizDesc] = useState('');
  const [bizDistrict, setBizDistrict] = useState('');
  const [bizCity, setBizCity] = useState('');
  const [bizPhone, setBizPhone] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [bizWebsite, setBizWebsite] = useState('');
  const [bizImage, setBizImage] = useState('');
  const [bizLat, setBizLat] = useState(6.9271);
  const [bizLng, setBizLng] = useState(79.8612);
  
  const [feedbackMsg, setFeedbackMsg] = useState('');
  
  // Event Form state
  const [eventForm, setEventForm] = useState({ id: '', name: '', date: '', category: '', description: '', banner: '' });
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventError, setEventError] = useState('');

  // Promo Form state
  const [promoForm, setPromoForm] = useState({ id: '', title: '', discount: '', code: '', validity: '' });
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Quick Post State
  const [quickPostContent, setQuickPostContent] = useState('');
  const [postError, setPostError] = useState('');
  const [quickPostImage, setQuickPostImage] = useState('');
  const [quickPostVisibility, setQuickPostVisibility] = useState('public');
  const [boostPost, setBoostPost] = useState(false);

  // Payment states
  const [selectedPack, setSelectedPack] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');

  const locationsMap = getLocations();
  const categories = getCategories();
  const packages = getPackages();

  const loadBizData = useCallback(() => {
    const allBiz = getBusinesses();
    let myBiz = allBiz.find(b => b.ownerId === user.id);
    
    if (!myBiz) {
      // Create empty profile
      myBiz = {
        id: 'b_' + Math.random().toString(36).substr(2, 9),
        ownerId: user.id,
        name: `${user.name}'s Place`,
        category: 'Dining',
        description: 'Describe your business',
        district: 'Colombo',
        city: 'Fort',
        phone: '',
        email: user.email,
        website: '',
        images: ['https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=600&q=80'],
        status: 'pending',
        rating: 0,
        lat: 6.9271,
        lng: 79.8612,
        subscription: 'basic',
        paymentVerified: false
      };
      saveBusiness(myBiz);
    }
    
    setBusiness(myBiz);
    setBizName(myBiz.name);
    setBizCategory(myBiz.category);
    setBizDesc(myBiz.description);
    setBizDistrict(myBiz.district);
    setBizCity(myBiz.city);
    setBizPhone(myBiz.phone);
    setBizEmail(myBiz.email);
    setBizWebsite(myBiz.website);
    setBizImage(myBiz.images[0] || '');
    setBizLat(myBiz.lat || 6.9271);
    setBizLng(myBiz.lng || 79.8612);

    // Load related posts
    const allEvents = getEvents().filter(e => e.businessId === myBiz.id);
    setEvents(allEvents);

    const allPromos = getPromotions().filter(p => p.businessId === myBiz.id);
    setPromotions(allPromos);

    const allPosts = getQuickPosts().filter(p => p.businessId === myBiz.id);
    setQuickPosts(allPosts);

    const allPayments = getPayments().filter(p => p.businessId === myBiz.id);
    setPayments(allPayments);
  }, [user]);

  useEffect(() => {
    loadBizData();
  }, [loadBizData]);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setFeedbackMsg('');

    const updatedBiz = {
      ...business,
      name: bizName,
      category: bizCategory,
      description: bizDesc,
      district: bizDistrict,
      city: bizCity,
      phone: bizPhone,
      email: bizEmail,
      website: bizWebsite,
      images: [bizImage],
      lat: parseFloat(bizLat),
      lng: parseFloat(bizLng),
      status: 'pending' // Re-verify on edit
    };

    saveBusiness(updatedBiz);
    setBusiness(updatedBiz);
    setFeedbackMsg('Profile updated! Pending Admin approval.');
  };

  // Check quotas based on package level
  const getLimits = () => {
    const limits = { events: 1, promos: 1, posts: 1 };
    if (business?.subscription === 'pro') {
      limits.events = 5;
      limits.promos = 5;
      limits.posts = 10;
    } else if (business?.subscription === 'elite') {
      limits.events = Infinity;
      limits.promos = Infinity;
      limits.posts = Infinity;
    }
    return limits;
  };

  // Event Planner Action
  const handleSaveEvent = (e) => {
    e.preventDefault();
    setEventError('');
    const limits = getLimits();

    if (!eventForm.id && events.length >= limits.events) {
      setEventError(`Upgrade subscription! Current package limit is ${limits.events} event(s).`);
      return;
    }

    const saved = {
      id: eventForm.id || 'e_' + Math.random().toString(36).substr(2, 9),
      businessId: business.id,
      name: eventForm.name,
      date: eventForm.date,
      category: eventForm.category,
      description: eventForm.description,
      banner: eventForm.banner || 'https://images.unsplash.com/photo-1530521951415-3dbd69e25bb3?auto=format&fit=crop&w=600&q=80',
      status: 'pending' // requires admin approval
    };

    saveEvent(saved);
    setShowEventModal(false);
    loadBizData();
  };

  const handleDeleteEvent = (id) => {
    deleteEvent(id);
    loadBizData();
  };

  // Promotions Action
  const handleSavePromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const limits = getLimits();

    if (!promoForm.id && promotions.length >= limits.promos) {
      setPromoError(`Upgrade subscription! Current package limit is ${limits.promos} promo(s).`);
      return;
    }

    const saved = {
      id: promoForm.id || 'p_' + Math.random().toString(36).substr(2, 9),
      businessId: business.id,
      title: promoForm.title,
      discount: promoForm.discount,
      code: promoForm.code,
      validity: promoForm.validity,
      status: business.paymentVerified ? 'approved' : 'pending'
    };

    savePromotion(saved);
    setShowPromoModal(false);
    loadBizData();
  };

  // Quick Post Action
  const handleCreateQuickPost = (e) => {
    e.preventDefault();
    setPostError('');
    const limits = getLimits();

    if (quickPosts.length >= limits.posts) {
      setPostError(`Upgrade subscription! Current package limit is ${limits.posts} post(s).`);
      return;
    }

    if (!quickPostContent.trim()) {
      setPostError('Post content cannot be empty.');
      return;
    }

    const newPost = {
      id: 'qp_' + Math.random().toString(36).substr(2, 9),
      businessId: business.id,
      content: quickPostContent,
      timestamp: new Date().toISOString(),
      banner: quickPostImage || '',
      visibility: quickPostVisibility || 'public',
      boosted: boostPost,
      status: quickPostVisibility === 'public' ? 'approved' : 'draft' // draft posts are not public
    };

    saveQuickPost(newPost);
    setQuickPostContent('');
    setQuickPostImage('');
    setQuickPostVisibility('public');
    setBoostPost(false);
    loadBizData();
  };

  // Subscription Payments
  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCVC) return;

    const paymentLog = {
      businessId: business.id,
      ownerId: user.id,
      packageName: selectedPack.name,
      amount: selectedPack.price,
      cardNumber: `xxxx-xxxx-xxxx-${cardNumber.slice(-4)}`
    };

    savePayment(paymentLog);

    // Update business local subscription state as pending payment validation
    const updatedBiz = {
      ...business,
      subscription: selectedPack.id.toLowerCase(),
      paymentVerified: false
    };
    saveBusiness(updatedBiz);
    setBusiness(updatedBiz);

    setShowPayModal(false);
    setSelectedPack(null);
    setCardNumber('');
    setCardExpiry('');
    setCardCVC('');
    loadBizData();
  };

  // Count Saves/Favorites in database
  const getFavoritesCount = () => {
    const allFavs = getDb(STORAGE.FAVORITES) || {};
    let count = 0;
    Object.values(allFavs).forEach(fav => {
      if (fav.businesses?.includes(business?.id)) count++;
    });
    return count;
  };

  return (
    <div>
      <div className="glass-card" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>{business?.name}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Status:{' '}
            <span style={{ fontWeight: 'bold' }}>
              {business?.status === 'approved' && <span style={{ color: 'var(--color-success)' }}>Approved &amp; Live</span>}
              {business?.status === 'pending' && <span style={{ color: 'var(--color-warning)' }}>Pending Admin Approval</span>}
              {business?.status === 'suspended' && <span style={{ color: 'var(--color-danger)' }}>Suspended</span>}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-featured">Package: {business?.subscription.toUpperCase()}</span>
          {business?.subscription !== 'basic' && !business?.paymentVerified && (
            <span className="badge badge-pending">Payment Verification Pending</span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${activeSubTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveSubTab('dashboard')}>Dashboard &amp; Stats</button>
        <button className={`tab ${activeSubTab === 'edit-profile' ? 'active' : ''}`} onClick={() => setActiveSubTab('edit-profile')}>Edit Profile</button>
        <button className={`tab ${activeSubTab === 'events' ? 'active' : ''}`} onClick={() => setActiveSubTab('events')}>Manage Events</button>
        <button className={`tab ${activeSubTab === 'promos' ? 'active' : ''}`} onClick={() => setActiveSubTab('promos')}>Manage Promotions</button>
        <button className={`tab ${activeSubTab === 'quick-posts' ? 'active' : ''}`} onClick={() => setActiveSubTab('quick-posts')}>Quick Posts</button>
        <button className={`tab ${activeSubTab === 'subscription' ? 'active' : ''}`} onClick={() => setActiveSubTab('subscription')}>Subscriptions</button>
      </div>

      {/* 1. Dashboard & Stats */}
      {activeSubTab === 'dashboard' && (
        <div>
          {/* Metrics grids */}
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Eye size={32} color="var(--color-brand-light)" style={{ margin: '0 auto 12px auto' }} />
              <h4>Profile Views (Mocked)</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-brand-light)' }}>348</h2>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Plus size={32} color="var(--color-accent-light)" style={{ margin: '0 auto 12px auto' }} />
              <h4>Bookmarks &amp; Saves</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-accent-light)' }}>{getFavoritesCount()}</h2>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <Shield size={32} color="var(--color-success)" style={{ margin: '0 auto 12px auto' }} />
              <h4>Average Rating</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-success)' }}>{business?.rating || 'New'}</h2>
            </div>
          </div>

          <h3 style={{ marginBottom: '16px' }}>Active Content Status</h3>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Content Title / Details</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map(e => (
                  <tr key={e.id}>
                    <td>{e.name} ({e.date})</td>
                    <td>Event</td>
                    <td>
                      <span className={`badge badge-${e.status}`}>{e.status.toUpperCase()}</span>
                    </td>
                  </tr>
                ))}
                {promotions.map(p => (
                  <tr key={p.id}>
                    <td>{p.title} (Code: {p.code})</td>
                    <td>Promotion</td>
                    <td>
                      <span className={`badge badge-${p.status}`}>{p.status.toUpperCase()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Edit Profile */}
      {activeSubTab === 'edit-profile' && (
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px' }}>Modify Place Profile</h3>

          {feedbackMsg && (
            <div className="badge badge-approved" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {feedbackMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input type="text" className="form-input" value={bizName} onChange={(e) => setBizName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={bizCategory} onChange={(e) => setBizCategory(e.target.value)}>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows="4" value={bizDesc} onChange={(e) => setBizDesc(e.target.value)} required></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">District</label>
                <select 
                  className="form-input" 
                  value={bizDistrict} 
                  onChange={(e) => {
                    setBizDistrict(e.target.value);
                    setBizCity('');
                  }}
                >
                  {Object.keys(locationsMap).map(dist => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <select className="form-input" value={bizCity} onChange={(e) => setBizCity(e.target.value)} required>
                  <option value="">Select City</option>
                  {bizDistrict && locationsMap[bizDistrict]?.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Photo Banner</label>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setBizImage(ev.target.result);
                      reader.readAsDataURL(f);
                    }}
                  />
                </div>
                {bizImage && bizImage.startsWith('data:') && (
                  <img 
                    src={bizImage} 
                    alt="Preview" 
                    style={{ width: '100px', height: '100px', borderRadius: '8px', objectFit: 'cover', border: '2px solid var(--color-brand-light)' }} 
                  />
                )}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Or paste image URL:</p>
              <input 
                type="text" 
                className="form-input" 
                placeholder="https://example.com/image.jpg" 
                value={bizImage.startsWith('http') ? bizImage : ''} 
                onChange={(e) => setBizImage(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-input" value={bizPhone} onChange={(e) => setBizPhone(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={bizEmail} onChange={(e) => setBizEmail(e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Website</label>
              <input type="text" className="form-input" value={bizWebsite} onChange={(e) => setBizWebsite(e.target.value)} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Map Latitude</label>
                <input type="number" step="0.0001" className="form-input" value={bizLat} onChange={(e) => setBizLat(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Map Longitude</label>
                <input type="number" step="0.0001" className="form-input" value={bizLng} onChange={(e) => setBizLng(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">Save Profile Details</button>
          </form>
        </div>
      )}

      {/* 3. Manage Events */}
      {activeSubTab === 'events' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Your Events ({events.length} / {getLimits().events === Infinity ? 'Unlimited' : getLimits().events})</h3>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEventForm({ id: '', name: '', date: '', category: 'Dining', description: '', banner: '' });
                setShowEventModal(true);
                setEventError('');
              }}
            >
              <Plus size={16} /> Create Event
            </button>
          </div>

          <div className="grid-3">
            {events.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-secondary)' }}>Create your first event to advertise schedules.</div>
            ) : (
              events.map(e => (
                <div key={e.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '120px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px' }}>
                    <img src={e.banner} alt={e.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <h4>{e.name}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0' }}>{e.date}</div>
                  <div style={{ marginBottom: '10px' }}>
                    Status: <span className={`badge badge-${e.status}`}>{e.status.toUpperCase()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <button 
                      className="btn btn-secondary btn-sm" style={{ flex: 1 }}
                      onClick={() => {
                        setEventForm({ ...e });
                        setShowEventModal(true);
                        setEventError('');
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEvent(e.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. Manage Promotions */}
      {activeSubTab === 'promos' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Active Promotions ({promotions.length} / {getLimits().promos === Infinity ? 'Unlimited' : getLimits().promos})</h3>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setPromoForm({ id: '', title: '', discount: '', code: '', validity: '' });
                setShowPromoModal(true);
                setPromoError('');
              }}
            >
              <Plus size={16} /> Add Promotion
            </button>
          </div>

          <div className="grid-3">
            {promotions.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-secondary)' }}>Offer discounts or deals to attract travelers.</div>
            ) : (
              promotions.map(p => (
                <div key={p.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-accent-light)', marginBottom: '8px' }}>
                    {p.discount}
                  </div>
                  <h4>{p.title}</h4>
                  <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '4px', textAlign: 'center', margin: '8px 0', border: '1px dashed var(--glass-border)', fontFamily: 'monospace', fontSize: '1.1rem' }}>
                    CODE: {p.code}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Valid until: {p.validity}</div>
                  <div style={{ marginBottom: '12px' }}>
                    Status: <span className={`badge badge-${p.status}`}>{p.status.toUpperCase()}</span>
                  </div>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setPromoForm({ ...p });
                      setShowPromoModal(true);
                      setPromoError('');
                    }}
                  >
                    <Edit3 size={14} /> Edit Offer
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. Quick Posts */}
      {activeSubTab === 'quick-posts' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
          <div className="glass-card">
            <h3>Publish Quick Post Card</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Publish text-based updates. Ceylon Vibe automatically renders a custom postcard graphic card for travelers.
            </p>

            {postError && <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: '10px' }}>{postError}</div>}

            <form onSubmit={handleCreateQuickPost}>
              <div className="form-group">
                <label className="form-label">Write your update (e.g. daily weather, special item, sunset view)</label>
                <textarea 
                  className="form-input" 
                  rows="4" 
                  placeholder="Today we have fresh seafood directly from the Weligama fisherboats..."
                  value={quickPostContent}
                  onChange={(e) => setQuickPostContent(e.target.value)}
                  maxLength={200}
                ></textarea>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textAlign: 'right', marginTop: '4px' }}>
                  {200 - quickPostContent.length} characters remaining
                </span>
              </div>
                <div className="form-group">
                  <label className="form-label">Attach image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setQuickPostImage(ev.target.result);
                      reader.readAsDataURL(f);
                    }}
                  />
                  {quickPostImage && (
                    <div style={{ marginTop: '8px' }}>
                      <img src={quickPostImage} alt="preview" style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--glass-border)' }} />
                    </div>
                  )}
                </div>

                <div className="form-group form-row" style={{ alignItems: 'center', gap: '16px' }}>
                  <div>
                    <label className="form-label">Visibility</label>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input type="radio" name="visibility" value="public" checked={quickPostVisibility === 'public'} onChange={() => setQuickPostVisibility('public')} />
                        <span style={{ fontSize: '0.9rem' }}>Public</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input type="radio" name="visibility" value="draft" checked={quickPostVisibility === 'draft'} onChange={() => setQuickPostVisibility('draft')} />
                        <span style={{ fontSize: '0.9rem' }}>Draft</span>
                      </label>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Draft posts are only visible to you and are not shown to travelers until published.
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Boost this post</label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                      <input type="checkbox" checked={boostPost} onChange={(e) => setBoostPost(e.target.checked)} />
                      <span style={{ fontSize: '0.9rem' }}>Feature in traveler feed</span>
                    </label>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      Boosted updates are highlighted for faster traveler discovery.
                    </div>
                  </div>
                </div>
              <button type="submit" className="btn btn-primary" style={{ gap: '8px' }}>
                <Send size={16} /> Publish Postcard
              </button>
            </form>
          </div>

          <div>
            <h3 style={{ marginBottom: '16px' }}>Live Postcard Preview</h3>
            {/* Automatic graphic rendering mock */}
            <div className="post-card">
              <div className="post-card-header">
                <span style={{ fontWeight: 'bold' }}>{business?.name}</span>
                <span>Category: {business?.category}</span>
              </div>
              <div className="post-card-content">
                {quickPostContent || 'Type something in the text editor to preview your postcard...'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>📍 {business?.city}</span>
                <span>Date: {new Date().toLocaleDateString()}</span>
              </div>
            </div>
            
            <h3 style={{ margin: '30px 0 16px 0' }}>Your Active Posts</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {quickPosts.length === 0 ? (
                <div style={{ color: 'var(--text-muted)' }}>No quick posts yet.</div>
              ) : (
                quickPosts.map(qp => (
                  <div key={qp.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px' }}>
                    <p style={{ fontSize: '0.9rem' }}>{qp.content}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      <span>Status: {qp.status}</span>
                      <span>Visibility: {qp.visibility || 'public'}</span>
                      {qp.boosted && <span className="badge badge-featured">Boosted</span>}
                      <span>{new Date(qp.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Subscriptions & Payments */}
      {activeSubTab === 'subscription' && (
        <div>
          <h3 style={{ marginBottom: '20px' }}>Upgrade Subscriptions</h3>
          <div className="grid-3" style={{ marginBottom: '40px' }}>
            {packages.map(pkg => {
              const isActive = business?.subscription === pkg.id;
              return (
                <div 
                  key={pkg.id} 
                  className="glass-card" 
                  style={{ 
                    borderColor: isActive ? 'var(--color-brand-light)' : 'var(--glass-border)',
                    boxShadow: isActive ? 'var(--shadow-neon)' : 'none',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <h3>{pkg.name} Package</h3>
                  <div style={{ margin: '12px 0', fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-brand-light)' }}>
                    ${pkg.price} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>/ month</span>
                  </div>
                  <ul style={{ listStyle: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', paddingLeft: 0 }}>
                    <li style={{ marginBottom: '8px' }}>⚡ Features: {pkg.limits}</li>
                    <li style={{ marginBottom: '8px' }}>✓ Priority map placement</li>
                    <li>✓ Social media postcard syndication</li>
                  </ul>
                  
                  {isActive ? (
                    <button className="btn btn-secondary" style={{ width: '100%', pointerEvents: 'none' }}>
                      Active Plan
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary" 
                      style={{ width: '100%' }}
                      onClick={() => {
                        setSelectedPack(pkg);
                        setShowPayModal(true);
                      }}
                    >
                      Subscribe
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <h3>Payment History</h3>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Subscription Package</th>
                  <th>Amount Paid</th>
                  <th>Card Used</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions found.</td>
                  </tr>
                ) : (
                  payments.map(pay => (
                    <tr key={pay.id}>
                      <td>{pay.packageName} Package</td>
                      <td>${pay.amount}</td>
                      <td>{pay.cardNumber || 'Free Tier'}</td>
                      <td>{pay.date}</td>
                      <td>
                        {pay.verified ? (
                          <span className="badge badge-approved" style={{ gap: '4px' }}>
                            <CheckCircle size={12} /> Verified
                          </span>
                        ) : (
                          <span className="badge badge-pending" style={{ gap: '4px' }}>
                            <Clock size={12} /> Pending Verification
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {showEventModal && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{eventForm.id ? 'Edit Event Details' : 'Publish New Event'}</h3>
              <button className="modal-close" onClick={() => setShowEventModal(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="modal-body">
              {eventError && <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: '10px' }}>{eventError}</div>}
              
              <form onSubmit={handleSaveEvent}>
                <div className="form-group">
                  <label className="form-label">Event Name</label>
                  <input 
                    type="text" className="form-input" 
                    value={eventForm.name} 
                    onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Event Date</label>
                    <input 
                      type="date" className="form-input" 
                      value={eventForm.date} 
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select 
                      className="form-input" 
                      value={eventForm.category} 
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Event Banner Image URL</label>
                  <input 
                    type="text" className="form-input" 
                    placeholder="https://images.unsplash.com/..." 
                    value={eventForm.banner} 
                    onChange={(e) => setEventForm({ ...eventForm, banner: e.target.value })} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    className="form-input" rows="4" 
                    value={eventForm.description} 
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} 
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary">Save Event &amp; Submit</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Promo Modal */}
      {showPromoModal && (
        <div className="modal-overlay" onClick={() => setShowPromoModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{promoForm.id ? 'Edit Promotional Offer' : 'Add New Promotional Offer'}</h3>
              <button className="modal-close" onClick={() => setShowPromoModal(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="modal-body">
              {promoError && <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: '10px' }}>{promoError}</div>}
              
              <form onSubmit={handleSavePromo}>
                <div className="form-group">
                  <label className="form-label">Promotion Title</label>
                  <input 
                    type="text" className="form-input" placeholder="e.g. 15% discount on all surf rentals"
                    value={promoForm.title} 
                    onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Discount Text</label>
                    <input 
                      type="text" className="form-input" placeholder="e.g. 15% OFF, Free Drink"
                      value={promoForm.discount} 
                      onChange={(e) => setPromoForm({ ...promoForm, discount: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Promo Code</label>
                    <input 
                      type="text" className="form-input" placeholder="SURF15"
                      value={promoForm.code} 
                      onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value })} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input 
                    type="date" className="form-input" 
                    value={promoForm.validity} 
                    onChange={(e) => setPromoForm({ ...promoForm, validity: e.target.value })} 
                    required 
                  />
                </div>
                <button type="submit" className="btn btn-primary">Submit Promotion</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Credit Card payment Modal */}
      {showPayModal && selectedPack && (
        <div className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Secure Payment - Subscribing {selectedPack.name}</h3>
              <button className="modal-close" onClick={() => setShowPayModal(false)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ background: 'rgba(15,118,110,0.1)', padding: '16px', borderRadius: '8px', border: '1px solid var(--color-brand)', marginBottom: '20px' }}>
                Total Due: <strong>${selectedPack.price}</strong> / month
              </div>

              <form onSubmit={handlePaySubmit}>
                <div className="form-group">
                  <label className="form-label">Credit Card Number</label>
                  <input 
                    type="text" className="form-input" placeholder="4111 2222 3333 4444" maxLength="16"
                    value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required 
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input 
                      type="text" className="form-input" placeholder="MM/YY" maxLength="5"
                      value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVC Security Code</label>
                    <input 
                      type="password" className="form-input" placeholder="123" maxLength="3"
                      value={cardCVC} onChange={(e) => setCardCVC(e.target.value)} required 
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-accent" style={{ width: '100%', gap: '8px' }}>
                  <CreditCard size={18} /> Pay &amp; Activate
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
