import { useState, useEffect } from 'react';

import { 
  Check as CheckIcon, X as XIcon, Award as AwardIcon, Volume2 as VolumeIcon, 
  Plus as PlusIcon, Trash2 as TrashIcon, Megaphone, Edit as EditIcon, Calendar 
} from 'lucide-react';
import { 
  getDb, 
  setDb, 
  getBusinesses, 
  saveBusiness, 
  getEvents, 
  saveEvent, 
  getPromotions, 
  savePromotion, 
  getQuickPosts, 
  saveQuickPost, 
  getPayments, 
  getAttractions, 
  getCategories, 
  getLocations, 
  addAnnouncement, 
  createNotification, 
  STORAGE 
} from '../data/mockDb';

export default function AdminView() {
  const [activeTab, setActiveTab] = useState('approvals');
  
  // Data lists
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [events, setEvents] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [quickPosts, setQuickPosts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState({});

  const [showRejectModal, setShowRejectModal] = useState(null); // { type, id }
  const [rejectFeedback, setRejectFeedback] = useState('');

  // Attraction Form State
  const [attractionForm, setAttractionForm] = useState({ id: '', name: '', district: '', city: '', category: '', description: '', image: '', contactInfo: '', lat: 6.9271, lng: 79.8612 });
  const [showAttractionModal, setShowAttractionModal] = useState(false);

  // Config Add States
  const [newCategory, setNewCategory] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newCity, setNewCity] = useState('');
  const [targetDistrictForCity, setTargetDistrictForCity] = useState('');

  // Announcement Form State
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceContent, setAnnounceContent] = useState('');
  const [announceTarget, setAnnounceTarget] = useState('all'); // 'all', 'business'
  const [announceSuccess, setAnnounceSuccess] = useState('');

  // Post On Behalf State (US-049)
  const [behalfBizId, setBehalfBizId] = useState('');
  const [behalfContent, setBehalfContent] = useState('');
  const [behalfSuccess, setBehalfSuccess] = useState('');

  const loadData = () => {
    setUsers(getDb(STORAGE.USERS));
    setBusinesses(getBusinesses());
    setEvents(getEvents());
    setPromotions(getPromotions());
    setQuickPosts(getQuickPosts());
    setPayments(getPayments());
    setAttractions(getAttractions());
    setCategories(getCategories());
    setLocations(getLocations());
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // Account suspend / active toggle (US-043)
  const toggleUserStatus = (userId) => {
    const allUsers = getDb(STORAGE.USERS);
    const updated = allUsers.map(u => {
      if (u.id === userId) {
        const newStatus = u.status === 'active' ? 'suspended' : 'active';
        return { ...u, status: newStatus };
      }
      return u;
    });
    setDb(STORAGE.USERS, updated);
    
    // Also suspend business profile if business owner is suspended
    const targetUser = updated.find(u => u.id === userId);
    if (targetUser && targetUser.role === 'business') {
      const allBiz = getBusinesses();
      const updatedBiz = allBiz.map(b => {
        if (b.ownerId === userId) {
          return { ...b, status: targetUser.status === 'suspended' ? 'suspended' : 'pending' };
        }
        return b;
      });
      setDb(STORAGE.BUSINESSES, updatedBiz);
    }

    loadData();
  };

  // Approval Actions (US-042, US-044, US-045, US-046, US-047, US-048)
  const handleApproveContent = (type, id) => {
    if (type === 'business') {
      const biz = businesses.find(b => b.id === id);
      biz.status = 'approved';
      saveBusiness(biz);
      createNotification(biz.ownerId, "Business Profile Approved!", `Your business profile "${biz.name}" is now live.`);
    } else if (type === 'event') {
      const ev = events.find(e => e.id === id);
      ev.status = 'approved';
      saveEvent(ev);
      const biz = businesses.find(b => b.id === ev.businessId);
      if (biz) createNotification(biz.ownerId, "Event Approved!", `Your event "${ev.name}" is approved.`);
    } else if (type === 'promotion') {
      const pr = promotions.find(p => p.id === id);
      pr.status = 'approved';
      savePromotion(pr);
      const biz = businesses.find(b => b.id === pr.businessId);
      if (biz) createNotification(biz.ownerId, "Promotion Approved!", `Your offer "${pr.title}" is approved.`);
    } else if (type === 'quick_post') {
      const qp = quickPosts.find(q => q.id === id);
      qp.status = 'approved';
      saveQuickPost(qp);
    }
    loadData();
  };

  const handleOpenReject = (type, id) => {
    setShowRejectModal({ type, id });
    setRejectFeedback('');
  };

  const handleRejectContent = (e) => {
    e.preventDefault();
    if (!rejectFeedback.trim()) return;

    const { type, id } = showRejectModal;

    if (type === 'business') {
      const biz = businesses.find(b => b.id === id);
      biz.status = 'rejected';
      biz.adminComment = rejectFeedback;
      saveBusiness(biz);
      createNotification(biz.ownerId, "Business Profile Rejected", `Rejection reason: ${rejectFeedback}`);
    } else if (type === 'event') {
      const ev = events.find(e => e.id === id);
      ev.status = 'rejected';
      ev.adminComment = rejectFeedback;
      saveEvent(ev);
      const biz = businesses.find(b => b.id === ev.businessId);
      if (biz) createNotification(biz.ownerId, "Event Rejected", `Your event "${ev.name}" was rejected. Feedback: ${rejectFeedback}`);
    } else if (type === 'promotion') {
      const pr = promotions.find(p => p.id === id);
      pr.status = 'rejected';
      pr.adminComment = rejectFeedback;
      savePromotion(pr);
      const biz = businesses.find(b => b.id === pr.businessId);
      if (biz) createNotification(biz.ownerId, "Promotion Rejected", `Your offer "${pr.title}" was rejected. Feedback: ${rejectFeedback}`);
    } else if (type === 'quick_post') {
      const qp = quickPosts.find(q => q.id === id);
      qp.status = 'rejected';
      qp.adminComment = rejectFeedback;
      saveQuickPost(qp);
    }

    setShowRejectModal(null);
    loadData();
  };

  // Payment Verification (US-054)
  const verifyPayment = (payId) => {
    const allPayments = getPayments();
    const pay = allPayments.find(p => p.id === payId);
    if (pay) {
      pay.verified = true;
      setDb(STORAGE.PAYMENTS, allPayments);

      // Verify business subscription active
      const allBiz = getBusinesses();
      const biz = allBiz.find(b => b.id === pay.businessId);
      if (biz) {
        biz.paymentVerified = true;
        saveBusiness(biz);
        createNotification(pay.ownerId, "Payment Verified!", `Your payment for ${pay.packageName} tier was verified.`);
      }
    }
    loadData();
  };

  // Tourist Attraction Content Creation (US-050)
  const handleSaveAttraction = (e) => {
    e.preventDefault();
    const allAtt = getAttractions();
    
    const saved = {
      id: attractionForm.id || 'a_' + Math.random().toString(36).substr(2, 9),
      name: attractionForm.name,
      district: attractionForm.district,
      city: attractionForm.city,
      category: attractionForm.category,
      description: attractionForm.description,
      image: attractionForm.image || 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=600&q=80',
      contactInfo: attractionForm.contactInfo,
      lat: parseFloat(attractionForm.lat),
      lng: parseFloat(attractionForm.lng)
    };

    if (attractionForm.id) {
      const index = allAtt.findIndex(a => a.id === attractionForm.id);
      allAtt[index] = saved;
    } else {
      allAtt.push(saved);
    }

    setDb(STORAGE.ATTRACTIONS, allAtt);
    setShowAttractionModal(false);
    loadData();
  };

  const handleDeleteAttraction = (id) => {
    const allAtt = getAttractions().filter(a => a.id !== id);
    setDb(STORAGE.ATTRACTIONS, allAtt);
    loadData();
  };

  // Announcements center dispatch (US-058, US-059)
  const handleSendAnnouncement = (e) => {
    e.preventDefault();
    if (!announceTitle || !announceContent) return;

    addAnnouncement({
      title: announceTitle,
      content: announceContent,
      target: announceTarget
    });

    setAnnounceTitle('');
    setAnnounceContent('');
    setAnnounceSuccess('Announcement sent successfully to all selected targets!');
    setTimeout(() => setAnnounceSuccess(''), 4000);
  };

  // Post On Behalf of Business (US-049)
  const handlePostBehalf = (e) => {
    e.preventDefault();
    if (!behalfBizId || !behalfContent) return;

    const newPost = {
      id: 'qp_' + Math.random().toString(36).substr(2, 9),
      businessId: behalfBizId,
      content: behalfContent,
      timestamp: new Date().toISOString(),
      status: 'approved'
    };

    saveQuickPost(newPost);
    setBehalfContent('');
    setBehalfBizId('');
    setBehalfSuccess('Posted successfully on behalf of business!');
    setTimeout(() => setBehalfSuccess(''), 4000);
    loadData();
  };

  // Config Add Functions (US-051, US-052)
  const addCategoryConfig = (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    const cats = getCategories();
    if (!cats.includes(newCategory)) {
      cats.push(newCategory);
      setDb(STORAGE.CATEGORIES, cats);
      setNewCategory('');
      loadData();
    }
  };

  const addDistrictConfig = (e) => {
    e.preventDefault();
    if (!newDistrict.trim()) return;
    const locs = getLocations();
    if (!locs[newDistrict]) {
      locs[newDistrict] = [];
      setDb(STORAGE.LOCATIONS, locs);
      setNewDistrict('');
      loadData();
    }
  };

  const addCityConfig = (e) => {
    e.preventDefault();
    if (!newCity.trim() || !targetDistrictForCity) return;
    const locs = getLocations();
    if (locs[targetDistrictForCity] && !locs[targetDistrictForCity].includes(newCity)) {
      locs[targetDistrictForCity].push(newCity);
      setDb(STORAGE.LOCATIONS, locs);
      setNewCity('');
      loadData();
    }
  };

  // Calculations for Reports (US-055, US-056, US-057)
  const getRevenueStats = () => {
    const verifiedPayments = payments.filter(p => p.verified);
    const sum = verifiedPayments.reduce((acc, p) => acc + p.amount, 0);
    return sum;
  };

  const getCategoryCount = (cat) => {
    return businesses.filter(b => b.category === cat).length;
  };

  return (
    <div>
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <h2>System Administration Control Panel</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome Suresh Perera. Monitor approvals, users, configurations, and performance statistics.</p>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ display: 'flex', flexWrap: 'wrap' }}>
        <button className={`tab ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>Approvals Center</button>
        <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Manage Accounts</button>
        <button className={`tab ${activeTab === 'attractions' ? 'active' : ''}`} onClick={() => setActiveTab('attractions')}>Tourist Attractions</button>
        <button className={`tab ${activeTab === 'payments' ? 'active' : ''}`} onClick={() => setActiveTab('payments')}>Verify Payments</button>
        <button className={`tab ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>Platform Reports</button>
        <button className={`tab ${activeTab === 'config' ? 'active' : ''}`} onClick={() => setActiveTab('config')}>System Configuration</button>
        <button className={`tab ${activeTab === 'announce' ? 'active' : ''}`} onClick={() => setActiveTab('announce')}>Announcements</button>
        <button className={`tab ${activeTab === 'behalf' ? 'active' : ''}`} onClick={() => setActiveTab('behalf')}>Ad Posting</button>
      </div>

      {/* 1. Approvals Center */}
      {activeTab === 'approvals' && (
        <div>
          {/* Business Profiles queue */}
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AwardIcon size={20} color="var(--color-brand-light)" /> Pending Business registrations &amp; Profiles
          </h3>
          <div className="table-container" style={{ marginBottom: '40px' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Business Name</th>
                  <th>Category</th>
                  <th>District / City</th>
                  <th>Subscription</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {businesses.filter(b => b.status === 'pending').length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No pending business profile updates.</td>
                  </tr>
                ) : (
                  businesses.filter(b => b.status === 'pending').map(b => (
                    <tr key={b.id}>
                      <td><strong>{b.name}</strong></td>
                      <td>{b.category}</td>
                      <td>{b.city}, {b.district}</td>
                      <td>{b.subscription.toUpperCase()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-primary btn-sm" style={{ marginRight: '8px', padding: '4px 8px' }} onClick={() => handleApproveContent('business', b.id)}>
                          <CheckIcon size={14} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} onClick={() => handleOpenReject('business', b.id)}>
                          <XIcon size={14} /> Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Events queue */}
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={20} color="var(--color-brand-light)" /> Pending Events &amp; Promotions
          </h3>
          <div className="table-container" style={{ marginBottom: '40px' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Content Title</th>
                  <th>Type</th>
                  <th>Business Host</th>
                  <th>Date / Validity</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.filter(e => e.status === 'pending').map(e => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>Event</td>
                    <td>{businesses.find(b => b.id === e.businessId)?.name}</td>
                    <td>{e.date}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-primary btn-sm" style={{ marginRight: '8px', padding: '4px 8px' }} onClick={() => handleApproveContent('event', e.id)}>
                        <CheckIcon size={14} /> Approve
                      </button>
                      <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} onClick={() => handleOpenReject('event', e.id)}>
                        <XIcon size={14} /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {promotions.filter(p => p.status === 'pending').map(p => (
                  <tr key={p.id}>
                    <td>{p.title} ({p.discount})</td>
                    <td>Promotion</td>
                    <td>{businesses.find(b => b.id === p.businessId)?.name}</td>
                    <td>Valid: {p.validity}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-primary btn-sm" style={{ marginRight: '8px', padding: '4px 8px' }} onClick={() => handleApproveContent('promotion', p.id)}>
                        <CheckIcon size={14} /> Approve
                      </button>
                      <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} onClick={() => handleOpenReject('promotion', p.id)}>
                        <XIcon size={14} /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {events.filter(e => e.status === 'pending').length === 0 && promotions.filter(p => p.status === 'pending').length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No pending events or promotions.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Manage Accounts */}
      {activeTab === 'users' && (
        <div>
          <h3 style={{ marginBottom: '16px' }}>Platform Accounts Manager</h3>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>System Compliance Status</th>
                  <th style={{ textAlign: 'right' }}>Compliance Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={u.avatar} alt="Avatar" style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                      <span>{u.name}</span>
                    </td>
                    <td>{u.email}</td>
                    <td><span className="badge badge-approved" style={{ background: u.role === 'admin' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)', color: u.role === 'admin' ? 'red' : 'cyan' }}>{u.role.toUpperCase()}</span></td>
                    <td>
                      <span className={`badge badge-${u.status}`}>
                        {u.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {u.role !== 'admin' && (
                        <button 
                          className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-primary'}`} 
                          onClick={() => toggleUserStatus(u.id)}
                        >
                          {u.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Tourist Attractions */}
      {activeTab === 'attractions' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Platform Tourist Attractions</h3>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setAttractionForm({ id: '', name: '', district: 'Colombo', city: 'Fort', category: 'Culture', description: '', image: '', contactInfo: '', lat: 6.9271, lng: 79.8612 });
                setShowAttractionModal(true);
              }}
            >
              <PlusIcon size={16} /> Add Attraction Spot
            </button>
          </div>

          <div className="grid-3">
            {attractions.map(a => (
              <div key={a.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: '140px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px' }}>
                  <img src={a.image} alt={a.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <h4>{a.name}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 12px 0' }}>
                  📍 {a.city}, {a.district} | {a.category}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button 
                    className="btn btn-secondary btn-sm" style={{ flex: 1 }}
                    onClick={() => {
                      setAttractionForm({ ...a });
                      setShowAttractionModal(true);
                    }}
                  >
                    <EditIcon size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAttraction(a.id)}>
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Verify Payments */}
      {activeTab === 'payments' && (
        <div>
          <h3 style={{ marginBottom: '16px' }}>Subscription Payment Audits</h3>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Business Venue</th>
                  <th>Plan Tier</th>
                  <th>Amount</th>
                  <th>Reference Card</th>
                  <th>Date</th>
                  <th>Compliance Status</th>
                  <th style={{ textAlign: 'right' }}>Verify Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td>{businesses.find(b => b.id === p.businessId)?.name}</td>
                    <td>{p.packageName} Package</td>
                    <td><strong>${p.amount}</strong></td>
                    <td>{p.cardNumber}</td>
                    <td>{p.date}</td>
                    <td>
                      <span className={`badge badge-${p.verified ? 'approved' : 'pending'}`}>
                        {p.verified ? 'Verified & Paid' : 'Pending Verification'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {!p.verified && (
                        <button className="btn btn-primary btn-sm" onClick={() => verifyPayment(p.id)}>
                          Approve Payment Verification
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Platform Reports & Analytics */}
      {activeTab === 'reports' && (
        <div>
          <div className="grid-3" style={{ marginBottom: '40px' }}>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <h4>Total Platform Revenue</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-success)', margin: '10px 0' }}>
                ${getRevenueStats()}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>From verified subscriptions</p>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <h4>Active Businesses</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-brand-light)', margin: '10px 0' }}>
                {businesses.filter(b => b.status === 'approved').length}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Fully approved directory entries</p>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <h4>Total Users Registered</h4>
              <h2 style={{ fontSize: '2.5rem', color: 'var(--color-accent-light)', margin: '10px 0' }}>
                {users.length}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Travelers &amp; Owners registered</p>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: '40px' }}>
            {/* Visual CSS-based Growth Chart */}
            <div className="glass-card">
              <h3>Monthly Subscription Revenue Growth</h3>
              <div className="chart-container">
                <div className="chart-bar" style={{ height: '30%' }}>
                  <span className="chart-bar-value">$19</span>
                  <span className="chart-bar-label">April</span>
                </div>
                <div className="chart-bar" style={{ height: '60%' }}>
                  <span className="chart-bar-value">$38</span>
                  <span className="chart-bar-label">May</span>
                </div>
                <div className="chart-bar" style={{ height: '90%' }}>
                  <span className="chart-bar-value">${getRevenueStats()}</span>
                  <span className="chart-bar-label">June (Current)</span>
                </div>
              </div>
            </div>

            {/* Visual CSS-based Category Distribution */}
            <div className="glass-card">
              <h3>Category Listings Distribution</h3>
              <div className="chart-container" style={{ borderColor: 'var(--glass-border)' }}>
                {categories.map((cat) => {
                  const count = getCategoryCount(cat);
                  const maxVal = Math.max(...categories.map(c => getCategoryCount(c)), 1);
                  const heightPercent = Math.max((count / maxVal) * 100, 10);
                  return (
                    <div key={cat} className="chart-bar" style={{ height: `${heightPercent}%`, background: 'linear-gradient(0deg, var(--color-accent), var(--color-accent-light))' }}>
                      <span className="chart-bar-value">{count}</span>
                      <span className="chart-bar-label">{cat}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. System Configuration */}
      {activeTab === 'config' && (
        <div className="grid-2">
          {/* Categories setup */}
          <div className="glass-card">
            <h3>Manage Listing Categories</h3>
            <ul style={{ margin: '15px 0', paddingLeft: '20px', color: 'var(--text-secondary)' }}>
              {categories.map(cat => (
                <li key={cat} style={{ marginBottom: '6px' }}>{cat}</li>
              ))}
            </ul>
            <form onSubmit={addCategoryConfig} style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" className="form-input" placeholder="New Category (e.g. Wildlife)"
                value={newCategory} onChange={(e) => setNewCategory(e.target.value)} required 
              />
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
            </form>
          </div>

          {/* Locations setup */}
          <div className="glass-card">
            <h3>Manage Districts &amp; Cities</h3>
            
            <div style={{ marginBottom: '20px', maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.1)' }}>
              {Object.keys(locations).map(dist => (
                <div key={dist} style={{ marginBottom: '10px' }}>
                  <strong>{dist}:</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                    {locations[dist]?.map(city => (
                      <span key={city} className="badge badge-approved" style={{ fontSize: '0.7rem' }}>{city}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={addDistrictConfig} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input 
                type="text" className="form-input" placeholder="Add District (e.g. Trincomalee)"
                value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} required 
              />
              <button type="submit" className="btn btn-secondary btn-sm">Add District</button>
            </form>

            <form onSubmit={addCityConfig} style={{ display: 'flex', gap: '8px' }}>
              <select className="form-input" value={targetDistrictForCity} onChange={(e) => setTargetDistrictForCity(e.target.value)} required>
                <option value="">Select District</option>
                {Object.keys(locations).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input 
                type="text" className="form-input" placeholder="Add City (e.g. Nilaveli)"
                value={newCity} onChange={(e) => setNewCity(e.target.value)} required 
              />
              <button type="submit" className="btn btn-primary btn-sm">Add City</button>
            </form>
          </div>
        </div>
      )}

      {/* 7. System Announcements */}
      {activeTab === 'announce' && (
        <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h3>Broadcast System Announcements</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Send announcements directly to dashboard feeds and mobile alert centers.
          </p>

          {announceSuccess && (
            <div className="badge badge-approved" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {announceSuccess}
            </div>
          )}

          <form onSubmit={handleSendAnnouncement}>
            <div className="form-group">
              <label className="form-label">Broadcast Target</label>
              <select className="form-input" value={announceTarget} onChange={(e) => setAnnounceTarget(e.target.value)}>
                <option value="all">All Users &amp; Travelers</option>
                <option value="business">Business Owners Only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Announcement Title</label>
              <input 
                type="text" className="form-input" placeholder="Advisory: Southern Coastal High Waves"
                value={announceTitle} onChange={(e) => setAnnounceTitle(e.target.value)} required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message Content</label>
              <textarea 
                className="form-input" rows="4" placeholder="Write announcement details here..."
                value={announceContent} onChange={(e) => setAnnounceContent(e.target.value)} required
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ gap: '8px' }}>
              <VolumeIcon size={18} /> Broadcast Now
            </button>
          </form>
        </div>
      )}

      {/* 8. Ad Posting on behalf of business (US-049) */}
      {activeTab === 'behalf' && (
        <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h3>Post Ads on Behalf of Businesses</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Publish advertising post updates on behalf of premium sponsors or offline advertisers.
          </p>

          {behalfSuccess && (
            <div className="badge badge-approved" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {behalfSuccess}
            </div>
          )}

          <form onSubmit={handlePostBehalf}>
            <div className="form-group">
              <label className="form-label">Sponsor Business</label>
              <select 
                className="form-input" 
                value={behalfBizId} 
                onChange={(e) => setBehalfBizId(e.target.value)}
                required
              >
                <option value="">Select Business Partner</option>
                {businesses.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Postcard Advert Content</label>
              <textarea 
                className="form-input" rows="4" 
                placeholder="Write the promotional postcard update here..."
                value={behalfContent} onChange={(e) => setBehalfContent(e.target.value)} required
              ></textarea>
            </div>

            <button type="submit" className="btn btn-accent" style={{ gap: '8px' }}>
              <Megaphone size={18} /> Publish sponsored Ad Card
            </button>
          </form>
        </div>
      )}

      {/* Attraction Modal */}
      {showAttractionModal && (
        <div className="modal-overlay" onClick={() => setShowAttractionModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{attractionForm.id ? 'Edit Attraction Spot' : 'Create Attraction Spot'}</h3>
              <button className="modal-close" onClick={() => setShowAttractionModal(false)}>
                <XIcon size={20} />
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSaveAttraction}>
                <div className="form-group">
                  <label className="form-label">Attraction Name</label>
                  <input 
                    type="text" className="form-input" value={attractionForm.name} 
                    onChange={(e) => setAttractionForm({ ...attractionForm, name: e.target.value })} required 
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">District</label>
                    <select 
                      className="form-input" 
                      value={attractionForm.district}
                      onChange={(e) => {
                        setAttractionForm({ ...attractionForm, district: e.target.value, city: '' });
                      }}
                      required
                    >
                      {Object.keys(locations).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <select 
                      className="form-input" 
                      value={attractionForm.city}
                      onChange={(e) => setAttractionForm({ ...attractionForm, city: e.target.value })}
                      required
                    >
                      <option value="">Select City</option>
                      {attractionForm.district && locations[attractionForm.district]?.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select 
                      className="form-input" 
                      value={attractionForm.category}
                      onChange={(e) => setAttractionForm({ ...attractionForm, category: e.target.value })}
                    >
                      {categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Banner Image URL</label>
                    <input 
                      type="text" className="form-input" 
                      value={attractionForm.image}
                      onChange={(e) => setAttractionForm({ ...attractionForm, image: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Location / Contact info</label>
                  <input 
                    type="text" className="form-input" placeholder="Sigiriya Road, Matale"
                    value={attractionForm.contactInfo}
                    onChange={(e) => setAttractionForm({ ...attractionForm, contactInfo: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    className="form-input" rows="3"
                    value={attractionForm.description}
                    onChange={(e) => setAttractionForm({ ...attractionForm, description: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input 
                      type="number" step="0.0001" className="form-input" 
                      value={attractionForm.lat}
                      onChange={(e) => setAttractionForm({ ...attractionForm, lat: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input 
                      type="number" step="0.0001" className="form-input" 
                      value={attractionForm.lng}
                      onChange={(e) => setAttractionForm({ ...attractionForm, lng: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary">Save Attraction Spot</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Reject Comments Feed Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Content Rejection Feedback</h3>
              <button className="modal-close" onClick={() => setShowRejectModal(null)}>
                <XIcon size={20} />
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleRejectContent}>
                <div className="form-group">
                  <label className="form-label">Rejection Reason &amp; Feedback Comments</label>
                  <textarea 
                    className="form-input" rows="4" 
                    placeholder="Provide comments explaining what corrections the business owner needs to make (e.g. inappropriate banner image, invalid promo dates)..."
                    value={rejectFeedback} onChange={(e) => setRejectFeedback(e.target.value)} required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>
                  Submit Rejection Comments
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
