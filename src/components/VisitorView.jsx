import { useState, useEffect, useRef } from 'react';
import { Search, Phone, Mail, Globe, Star, MessageSquare, Heart, Navigation, Compass, Sparkles, Tag, X, Play, Pause, MapPin, Calendar, Filter } from 'lucide-react';
import { 
  getBusinesses, 
  getEvents, 
  getQuickPosts,
  getPromotions,
  getLocations, 
  getCategories, 
  getReviews, 
  addReview, 
  getFavorites, 
  toggleFavorite, 
  createNotification 
} from '../data/mockDb';

export default function VisitorView({ viewType = 'home', user, onOpenAuth }) {
  const categories = getCategories();
  const [activeTab, setActiveTab] = useState('(ALL)');
  const [searchQuery, setSearchQuery] = useState('');
  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDistrict, setSelectedDistrict] = useState('Hambantota');
  const [selectedCity, setSelectedCity] = useState('Tangalle');
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailType, setDetailType] = useState(null);
  const pageTitle = viewType === 'attractions' ? 'Attractions & Destinations' : 'Sri Lanka Travel & Activity Directory';
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [showDirections, setShowDirections] = useState(false);
  const [favorites, setFavorites] = useState({ businesses: [], events: [] });
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const videoRef = useRef(null);
  const locationsMap = getLocations();

  useEffect(() => {
    if (user) {
      setFavorites(getFavorites(user.id));
    } else {
      setFavorites({ businesses: [], events: [] });
    }
  }, [user, selectedItem]);

  const handleFavoriteToggle = (type, itemId, e) => {
    e.stopPropagation();
    if (!user) { onOpenAuth('login'); return; }
    const updated = toggleFavorite(user.id, type, itemId);
    setFavorites({ ...updated });
    if (type === 'businesses') {
      const biz = getBusinesses().find(b => b.id === itemId);
      createNotification(user.id, "Favorite Saved", `You have saved "${biz.name}" to your favorites.`);
    } else {
      const ev = getEvents().find(e => e.id === itemId);
      createNotification(user.id, "Post/Event Saved", `You saved "${ev.name}" to your favorites list.`);
    }
  };

  const submitReview = (e) => {
    e.preventDefault();
    setReviewError('');
    if (!user) { onOpenAuth('login'); return; }
    if (!newComment.trim()) { setReviewError('Review comment cannot be empty.'); return; }
    addReview({ businessId: selectedItem.id, userId: user.id, userName: user.name, rating: newRating, comment: newComment });
    const updatedBiz = getBusinesses().find(b => b.id === selectedItem.id);
    setSelectedItem(updatedBiz);
    setNewComment('');
    setNewRating(5);
  };

  const getFilteredBusinesses = () => {
    return getBusinesses().filter(b => {
      if (b.status !== 'approved') return false;
      const matchesDistrict = selectedDistrict ? b.district === selectedDistrict : true;
      const matchesCity = selectedCity ? b.city === selectedCity : true;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery ? true : (
        b.name.toLowerCase().includes(searchLower) || b.about.toLowerCase().includes(searchLower) ||
        b.businessType.toLowerCase().includes(searchLower) || (b.services && b.services.toLowerCase().includes(searchLower))
      );
      return matchesDistrict && matchesCity && matchesSearch;
    });
  };

  const getFilteredPosts = (overrideCategory = null) => {
    const targetCategory = overrideCategory || activeTab;
    return getEvents().filter(post => {
      if (post.status !== 'approved') return false;
      const matchesDate = plannedDate ? post.date === plannedDate : true;
      const matchesCategory = targetCategory === '(ALL)' ? true : post.category === targetCategory;
      const biz = getBusinesses().find(b => b.id === post.businessId);
      if (!biz || biz.status !== 'approved') return false;
      const matchesDistrict = selectedDistrict ? biz.district === selectedDistrict : true;
      const matchesCity = selectedCity ? biz.city === selectedCity : true;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery ? true : (
        post.name.toLowerCase().includes(searchLower) || post.description.toLowerCase().includes(searchLower) ||
        (post.keywords && post.keywords.some(k => k.toLowerCase().includes(searchLower))) || biz.name.toLowerCase().includes(searchLower)
      );
      return matchesDate && matchesCategory && matchesDistrict && matchesCity && matchesSearch;
    });
  };

  const getFilteredQuickPosts = () => {
    return getQuickPosts().filter(p => {
      if (p.status !== 'approved') return false;
      if (p.visibility && p.visibility !== 'public') return false;
      const biz = getBusinesses().find(b => b.id === p.businessId);
      if (!biz || biz.status !== 'approved') return false;
      const matchesDistrict = selectedDistrict ? biz.district === selectedDistrict : true;
      const matchesCity = selectedCity ? biz.city === selectedCity : true;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery ? true : (
        (p.content && p.content.toLowerCase().includes(searchLower)) || biz.name.toLowerCase().includes(searchLower)
      );
      return matchesDistrict && matchesCity && matchesSearch;
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const getFilteredPromotions = () => {
    return getPromotions().filter(p => {
      if (p.status !== 'approved') return false;
      if (p.visibility && p.visibility !== 'public') return false;
      const biz = getBusinesses().find(b => b.id === p.businessId);
      if (!biz || biz.status !== 'approved') return false;
      const matchesDistrict = selectedDistrict ? biz.district === selectedDistrict : true;
      const matchesCity = selectedCity ? biz.city === selectedCity : true;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery ? true : (
        p.title.toLowerCase().includes(searchLower) ||
        (p.discount && p.discount.toLowerCase().includes(searchLower)) ||
        p.code.toLowerCase().includes(searchLower) ||
        biz.name.toLowerCase().includes(searchLower)
      );
      return matchesDistrict && matchesCity && matchesSearch;
    }).sort((a, b) => new Date(a.validity) - new Date(b.validity));
  };

  const currentPosts = getFilteredPosts();
  const currentQuickPosts = getFilteredQuickPosts();
  const currentPromotions = getFilteredPromotions();
  const currentBusinesses = getFilteredBusinesses();
  const approvedBusinessesCount = getBusinesses().filter(b => b.status === 'approved').length;
  const approvedExperiencesCount = getEvents().filter(e => e.status === 'approved').length;
  const visibleQuickPostsCount = getQuickPosts().filter(p => p.status === 'approved' && (!p.visibility || p.visibility === 'public')).length;
  const liveDealsCount = getPromotions().filter(p => p.status === 'approved' && (!p.visibility || p.visibility === 'public')).length;
  const featuredExperiences = currentPosts.slice(0, 3);
  const travelerBuzz = currentQuickPosts.slice(0, 3);

  const handleToggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) { video.play(); setIsVideoPaused(false); }
    else { video.pause(); setIsVideoPaused(true); }
  };

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* ── HERO ── */}
      <div className="hero hero-video" style={{ position: 'relative', minHeight: '92vh', display: 'flex', alignItems: 'center' }}>
        <video ref={videoRef} className="hero-bg-video" autoPlay muted loop playsInline>
          <source src="https://videos.pexels.com/video-files/32504501/13860760_3840_2160_30fps.mp4" type="video/mp4" />
        </video>
        <div className="hero-overlay" style={{ background: 'linear-gradient(to bottom, rgba(5,15,30,0.55) 0%, rgba(5,15,30,0.75) 100%)' }} />

        <div className="hero-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '780px', margin: '0 auto', padding: '0 24px' }}>
          {/* Pill badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(20,184,166,0.18)', border: '1px solid rgba(20,184,166,0.4)', borderRadius: '999px', padding: '6px 18px', marginBottom: '28px' }}>
            <Sparkles size={14} color="#2dd4bf" />
            <span style={{ fontSize: '0.78rem', color: '#2dd4bf', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Sri Lanka's Premier Travel Platform</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', fontWeight: '800', lineHeight: 1.15, color: '#fff', marginBottom: '20px', letterSpacing: '-0.02em' }}>
            {pageTitle}
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.75, marginBottom: '36px', maxWidth: '580px', margin: '0 auto 36px auto' }}>
            Discover authentic experiences, local business insights, and curated itineraries for every explorer.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '40px' }}>
            <button className="btn btn-primary btn-lg" onClick={() => setSelectedDistrict('Galle')}
              style={{ padding: '14px 32px', borderRadius: '999px', fontWeight: '700', fontSize: '0.95rem' }}>
              Explore Destinations
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => setSelectedCity('Tangalle')}
              style={{ padding: '14px 32px', borderRadius: '999px', fontWeight: '700', fontSize: '0.95rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff' }}>
              View Top Picks
            </button>
          </div>

          {/* Quick links */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[['Featured Experiences', () => setSelectedDistrict('Colombo')], ['Best Local Hosts', () => setSelectedCity('Bentota')], ['Cultural Trails', () => setSelectedDistrict('Kandy')]].map(([label, fn]) => (
              <button key={label} onClick={fn}
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)', borderRadius: '999px', padding: '8px 20px', fontSize: '0.82rem', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.15)'}
                onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
              >{label}</button>
            ))}
          </div>
        </div>

        {/* Video toggle */}
        <button className="hero-video-toggle" onClick={handleToggleVideo}
          aria-label={isVideoPaused ? 'Play video' : 'Pause video'}
          style={{ position: 'absolute', bottom: '28px', right: '28px', zIndex: 3, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
          {isVideoPaused ? <Play size={16} /> : <Pause size={16} />}
        </button>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '28px', left: '50%', transform: 'translateX(-50%)', zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', opacity: 0.5 }}>
          <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.5)' }} />
          <span style={{ fontSize: '0.65rem', color: '#fff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll</span>
        </div>
      </div>

      {/* ── STATS STRIP ── */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--glass-border)', padding: '28px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'center', gap: '60px', flexWrap: 'wrap' }}>
          {[
            ['Trusted Stays', approvedBusinessesCount, '🏨'],
            ['Live Itineraries', approvedExperiencesCount, '📅'],
            ['Live Deals', liveDealsCount, '💸'],
            ['Traveler Buzz', visibleQuickPostsCount, '💬']
          ].map(([label, count, icon]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.85rem', marginBottom: '4px' }}>{icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-brand-light)', lineHeight: 1 }}>{count}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PLANNER / SEARCH BAR ── */}
      <div style={{ background: 'var(--bg-primary)', padding: '32px 24px', borderBottom: '1px solid var(--glass-border)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Filter size={16} color="var(--color-brand-light)" />
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Plan Your Visit</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr 1fr', gap: '12px' }}>

            {/* Date */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={12} /> Travel Date
              </label>
              <input type="date" className="form-input" value={plannedDate} onChange={(e) => setPlannedDate(e.target.value)}
                style={{ borderRadius: '10px', border: '1px solid var(--glass-border)', padding: '10px 14px', fontSize: '0.9rem' }} />
            </div>

            {/* District */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={12} /> District
              </label>
              <select className="form-input" value={selectedDistrict}
                onChange={(e) => { setSelectedDistrict(e.target.value); setSelectedCity(''); }}
                style={{ borderRadius: '10px', border: '1px solid var(--glass-border)', padding: '10px 14px', fontSize: '0.9rem' }}>
                <option value="">All Districts</option>
                {Object.keys(locationsMap).map(dist => <option key={dist} value={dist}>{dist}</option>)}
              </select>
            </div>

            {/* City */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Compass size={12} /> City
              </label>
              <select className="form-input" value={selectedCity} disabled={!selectedDistrict}
                onChange={(e) => setSelectedCity(e.target.value)}
                style={{ borderRadius: '10px', border: '1px solid var(--glass-border)', padding: '10px 14px', fontSize: '0.9rem', opacity: !selectedDistrict ? 0.5 : 1 }}>
                <option value="">All Cities</option>
                {selectedDistrict && locationsMap[selectedDistrict]?.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>

            {/* Search */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Search size={12} /> Keywords
              </label>
              <div style={{ position: 'relative' }}>
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="text" placeholder="lobster, buffet, safari..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)} className="form-input"
                  style={{ paddingLeft: '36px', borderRadius: '10px', border: '1px solid var(--glass-border)', padding: '10px 14px 10px 36px', fontSize: '0.9rem' }} />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── FEATURED EXPERIENCES ── */}
      <div style={{ padding: '56px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-brand-light)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Today's Highlights</p>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>Featured Experiences</h2>
        </div>

        <div className="grid-3">
          {featuredExperiences.length === 0 ? (
            <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No experiences available for selected filters.
            </div>
          ) : (
            featuredExperiences.map(experience => {
              const biz = getBusinesses().find(b => b.id === experience.businessId);
              return (
                <div key={experience.id} className="glass-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: '0', padding: '0', overflow: 'hidden', borderRadius: '16px', cursor: 'pointer', transition: 'transform 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                  onClick={() => { setSelectedItem(experience); setDetailType('post'); setShowDirections(false); }}>
                  <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                    <img src={experience.banner} alt={experience.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)' }} />
                    <span style={{ position: 'absolute', top: '14px', left: '14px', background: 'rgba(20,184,166,0.9)', color: '#fff', fontSize: '0.7rem', fontWeight: '700', padding: '4px 10px', borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {experience.category}
                    </span>
                    <span style={{ position: 'absolute', bottom: '12px', right: '14px', color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem' }}>{experience.date}</span>
                  </div>
                  <div style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '8px' }}>{experience.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.65, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '16px' }}>
                      {experience.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{biz?.name}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-brand-light)', fontWeight: '600' }}>View →</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── DEALS & PROMOTIONS ── */}
      {currentPromotions.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', padding: '56px 24px', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-brand-light)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Exclusive Offers</p>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>Deals & Promotions</h2>
            </div>
            <div className="grid-3">
              {currentPromotions.map(promo => {
                const biz = getBusinesses().find(b => b.id === promo.businessId);
                return (
                  <div key={promo.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-accent-light)' }}>{promo.discount}</div>
                    <h3 style={{ margin: 0 }}>{promo.title}</h3>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{biz?.name} · {biz?.city}</div>
                    <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '10px', border: '1px dashed var(--glass-border)' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '6px' }}>Code: {promo.code}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Valid until {promo.validity}</div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>{biz?.businessType}</span>
                      <span className="badge badge-approved">Live</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── TRAVELER BUZZ ── */}
      {travelerBuzz.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', padding: '56px 24px', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-brand-light)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Live Updates</p>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0 }}>Traveler Buzz</h2>
            </div>
            <div className="grid-3">
              {travelerBuzz.map(post => {
                const biz = getBusinesses().find(b => b.id === post.businessId);
                return (
                  <div key={post.id} style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--color-brand-light)' }}>{biz?.name}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(post.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.65, flex: 1 }}>{post.content}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={11} />{biz?.city}</span>
                      {post.boosted && <span style={{ background: 'rgba(20,184,166,0.15)', color: 'var(--color-brand-light)', padding: '2px 8px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700' }}>Boosted</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── CATEGORY TABS ── */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px 0 24px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '36px', paddingBottom: '20px', borderBottom: '1px solid var(--glass-border)' }}>
          {['(ALL)', 'Promotions', ...categories].map(cat => (
            <button key={cat}
              onClick={() => setActiveTab(cat)}
              style={{
                padding: '8px 18px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid',
                borderColor: activeTab === cat ? 'var(--color-brand-light)' : 'var(--glass-border)',
                background: activeTab === cat ? 'var(--color-brand-light)' : 'transparent',
                color: activeTab === cat ? '#fff' : 'var(--text-secondary)'
              }}>
              {cat === '(ALL)' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {activeTab === 'Promotions' ? (
          <div style={{ paddingBottom: '60px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '18px' }}>Discover Current Deals</h3>
            {currentPromotions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', border: '1px dashed var(--glass-border)', borderRadius: '14px' }}>
                No promotions are available for your selected filters.
              </div>
            ) : (
              <div className="grid-3" style={{ gap: '20px' }}>
                {currentPromotions.map(promo => {
                  const biz = getBusinesses().find(b => b.id === promo.businessId);
                  return (
                    <div key={promo.id}
                      onClick={() => { setSelectedItem(promo); setDetailType('promotion'); setShowDirections(false); }}
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '18px', padding: '22px', cursor: 'pointer', transition: 'transform 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-brand-light)', marginBottom: '6px' }}>{biz?.name}</div>
                          <div style={{ fontSize: '0.95rem', fontWeight: '800' }}>{promo.title}</div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '6px 12px', borderRadius: '999px' }}>{biz?.city}</span>
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--color-accent-light)' }}>{promo.discount}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px' }}>Use code <strong>{promo.code}</strong></div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span>Valid until {promo.validity}</span>
                        <span className="badge badge-approved">Live</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : activeTab === '(ALL)' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '36px', paddingBottom: '60px' }}>

            {/* Left: Businesses */}
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <Compass size={16} color="var(--color-brand-light)" /> Businesses ({currentBusinesses.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {currentBusinesses.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', border: '1px dashed var(--glass-border)', borderRadius: '12px', fontSize: '0.875rem' }}>
                    No businesses in {selectedCity || 'this area'}.
                  </div>
                ) : (
                  currentBusinesses.map(b => (
                    <div key={b.id}
                      onClick={() => { setSelectedItem(b); setDetailType('business'); setShowDirections(false); }}
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-brand-light)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
                      <div style={{ height: '110px', overflow: 'hidden' }}>
                        <img src={b.images[0]} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div style={{ padding: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                          <h4 style={{ fontSize: '0.92rem', fontWeight: '700', margin: 0 }}>{b.name}</h4>
                          <span style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: '700', whiteSpace: 'nowrap' }}>★ {b.rating || 'New'}</span>
                        </div>
                        <span style={{ fontSize: '0.68rem', background: 'rgba(20,184,166,0.12)', color: 'var(--color-brand-light)', padding: '2px 8px', borderRadius: '999px', fontWeight: '600' }}>
                          {b.businessType}
                        </span>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>
                          {b.about}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right: Posts */}
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Activities & Offers — {plannedDate} ({currentPosts.length})
              </h3>

              {currentQuickPosts.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <p style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--color-brand-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Live Updates</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {currentQuickPosts.slice(0, 5).map(qp => {
                      const biz = getBusinesses().find(b => b.id === qp.businessId);
                      return (
                        <div key={qp.id}
                          onClick={() => { setSelectedItem(qp); setDetailType('post'); setShowDirections(false); }}
                          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '14px', display: 'flex', gap: '14px', cursor: 'pointer', transition: 'border-color 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-brand-light)'}
                          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
                          {qp.banner && (
                            <div style={{ width: '80px', height: '60px', overflow: 'hidden', borderRadius: '8px', flex: '0 0 80px' }}>
                              <img src={qp.banner} alt="post" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--color-brand-light)' }}>{biz?.name}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{qp.content}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px' }}>{new Date(qp.timestamp).toLocaleString()}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentPosts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', border: '1px dashed var(--glass-border)', borderRadius: '14px' }}>
                  No offers on {plannedDate} in {selectedCity || 'selected area'}.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {categories.map(cat => {
                    const catPosts = getFilteredPosts(cat);
                    if (catPosts.length === 0) return null;
                    return (
                      <div key={cat} style={{ border: '1px solid var(--glass-border)', borderRadius: '14px', overflow: 'hidden' }}>
                        <div style={{ padding: '14px 18px', background: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)' }}>
                          <span style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--color-brand-light)' }}>🏷️ {cat}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{catPosts.length} post{catPosts.length > 1 ? 's' : ''}</span>
                        </div>
                        <div className="grid-2" style={{ padding: '16px', gap: '12px' }}>
                          {catPosts.map(post => {
                            const biz = getBusinesses().find(b => b.id === post.businessId);
                            return (
                              <div key={post.id}
                                onClick={() => { setSelectedItem(post); setDetailType('post'); setShowDirections(false); }}
                                style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', borderRadius: '10px', overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-brand-light)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
                                <div style={{ height: '90px', overflow: 'hidden' }}>
                                  <img src={post.banner} alt={post.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{ padding: '12px' }}>
                                  <h4 style={{ fontSize: '0.88rem', fontWeight: '700', marginBottom: '4px' }}>{post.name}</h4>
                                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>By {biz?.name}</span>
                                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '6px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {post.description}
                                  </p>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                                    {post.keywords?.slice(0, 3).map(kw => (
                                      <span key={kw} style={{ fontSize: '0.65rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: '999px', padding: '1px 7px' }}>#{kw}</span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        ) : (
          /* ── SPECIFIC CATEGORY VIEW ── */
          <div style={{ paddingBottom: '60px' }}>
            <h3 style={{ marginBottom: '24px', fontSize: '1.1rem', fontWeight: '700' }}>
              {activeTab} &mdash; {plannedDate} &mdash; {selectedCity || 'All Cities'}
              <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '400' }}>({currentPosts.length} result{currentPosts.length !== 1 ? 's' : ''})</span>
            </h3>
            {currentPosts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)', border: '1px dashed var(--glass-border)', borderRadius: '14px' }}>
                No {activeTab} listings for this date and location.
              </div>
            ) : (
              <div className="grid-3">
                {currentPosts.map(post => {
                  const biz = getBusinesses().find(b => b.id === post.businessId);
                  return (
                    <div key={post.id}
                      onClick={() => { setSelectedItem(post); setDetailType('post'); setShowDirections(false); }}
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                      <div style={{ height: '170px', overflow: 'hidden', position: 'relative' }}>
                        <img src={post.banner} alt={post.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          onClick={(e) => handleFavoriteToggle('events', post.id, e)}>
                          <Heart size={15} fill={favorites.events?.includes(post.id) ? 'var(--color-danger)' : 'none'} color={favorites.events?.includes(post.id) ? 'var(--color-danger)' : '#fff'} />
                        </button>
                      </div>
                      <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '4px' }}>{post.name}</h3>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>By {biz?.name} · {biz?.businessType}</div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1, lineHeight: 1.6 }}>
                          {post.description}
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '12px' }}>
                          {post.keywords?.map(kw => (
                            <span key={kw} style={{ fontSize: '0.65rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: '999px', padding: '2px 8px' }}>#{kw}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── DETAIL MODAL ── */}
      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="modal-content" style={{ maxWidth: '860px', borderRadius: '20px', overflow: 'hidden', padding: '0' }} onClick={(e) => e.stopPropagation()}>

            {/* Modal Hero Image */}
            <div style={{ position: 'relative', height: '280px' }}>
              <img src={selectedItem.images ? selectedItem.images[0] : selectedItem.banner} alt="Banner"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)' }} />
              <button className="modal-close"
                onClick={() => setSelectedItem(null)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
                <X size={18} />
              </button>
              <div style={{ position: 'absolute', bottom: '20px', left: '24px' }}>
                <h2 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '800', margin: 0, textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                  {selectedItem.name || selectedItem.title}
                </h2>
              </div>
            </div>

            <div style={{ padding: '28px', maxHeight: '65vh', overflowY: 'auto' }}>
              {/* Badges */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <span style={{ background: 'rgba(20,184,166,0.15)', color: 'var(--color-brand-light)', fontSize: '0.75rem', fontWeight: '700', padding: '4px 12px', borderRadius: '999px', border: '1px solid rgba(20,184,166,0.3)' }}>
                  {detailType === 'promotion' ? 'Promotion' : selectedItem.businessType || selectedItem.category}
                </span>
                {detailType === 'business' && selectedItem.subscription === 'elite' && (
                  <span className="badge badge-featured">⭐ Elite Partner</span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px' }}>
                {/* Details */}
                <div>
                  <h4 style={{ marginBottom: '8px', fontWeight: '700' }}>{detailType === 'business' ? 'About This Venue' : detailType === 'promotion' ? 'About This Promotion' : 'About This Offer'}</h4>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '0.9rem', lineHeight: 1.7 }}>
                    {selectedItem.about || selectedItem.description}
                  </p>

                  {detailType === 'promotion' && (
                    <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: '700', marginBottom: '10px' }}>Promotion Details</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        <div><strong>Discount</strong><br />{selectedItem.discount}</div>
                        <div><strong>Code</strong><br />{selectedItem.code}</div>
                        <div><strong>Valid until</strong><br />{selectedItem.validity}</div>
                        <div><strong>Venue</strong><br />{getBusinesses().find(b => b.id === selectedItem.businessId)?.name || 'Unknown'}</div>
                      </div>
                    </div>
                  )}

                  {detailType === 'business' && selectedItem.services && (
                    <div style={{ marginBottom: '20px' }}>
                      <h4 style={{ marginBottom: '10px', fontWeight: '700', fontSize: '0.9rem' }}>Services</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {selectedItem.services.split(',').map(serv => (
                          <span key={serv} style={{ fontSize: '0.78rem', background: 'rgba(20,184,166,0.08)', color: 'var(--color-brand-light)', border: '1px solid rgba(20,184,166,0.2)', padding: '4px 12px', borderRadius: '999px' }}>
                            {serv.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contact */}
                  {(() => {
                    const biz = detailType === 'business' ? selectedItem : getBusinesses().find(b => b.id === selectedItem.businessId);
                    if (!biz) return null;
                    return (
                      <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                        <h4 style={{ marginBottom: '12px', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Contact</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Phone size={15} color="var(--color-brand-light)" /><span>{biz.phone}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Mail size={15} color="var(--color-brand-light)" /><span>{biz.email}</span>
                          </div>
                          {biz.website && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <Globe size={15} color="var(--color-brand-light)" />
                              <a href={biz.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-brand-light)', textDecoration: 'underline', fontSize: '0.875rem' }}>{biz.website}</a>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {detailType === 'post' && selectedItem.keywords && (
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
                      <Tag size={14} color="var(--text-muted)" />
                      {selectedItem.keywords.map(kw => (
                        <span key={kw} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)', borderRadius: '999px', padding: '2px 8px' }}>#{kw}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Map */}
                <div>
                  <h4 style={{ marginBottom: '12px', fontWeight: '700', fontSize: '0.9rem' }}>Location</h4>
                  <div className="mock-map" style={{ borderRadius: '12px', overflow: 'hidden', marginBottom: '12px' }}>
                    <div className="mock-map-grid"></div>
                    <div className="mock-map-road" style={{ width: '100%', height: '8px', top: '50%', left: 0 }}></div>
                    <div className="mock-map-road" style={{ width: '8px', height: '100%', top: 0, left: '50%' }}></div>
                    <div className="mock-map-pin" style={{ top: '50%', left: '50%' }}></div>
                    {showDirections && (
                      <svg style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0 }}>
                        <path d="M 20 220 Q 80 180, 150 150 T 200 120" fill="none" stroke="var(--color-brand-light)" strokeWidth="4" strokeDasharray="5, 5" />
                        <circle cx="20" cy="220" r="6" fill="var(--color-accent)" />
                        <text x="30" y="225" fill="#fff" fontSize="9" fontWeight="bold">Your Hotel</text>
                      </svg>
                    )}
                    {(() => {
                      const biz = detailType === 'business' ? selectedItem : getBusinesses().find(b => b.id === selectedItem.businessId);
                      return (
                        <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(15,23,41,0.9)', padding: '5px 10px', borderRadius: '6px', fontSize: '0.72rem', border: '1px solid var(--glass-border)' }}>
                          GPS: {biz?.lat?.toFixed(4) || '6.0232'}, {biz?.lng?.toFixed(4) || '80.7972'}
                        </div>
                      );
                    })()}
                  </div>
                  <button className="btn btn-secondary" style={{ width: '100%', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onClick={() => setShowDirections(!showDirections)}>
                    <Navigation size={15} />
                    {showDirections ? 'Clear Route' : 'Get Directions'}
                  </button>
                </div>
              </div>

              {/* Reviews */}
              {detailType === 'business' && (
                <div style={{ marginTop: '32px', paddingTop: '28px', borderTop: '1px solid var(--glass-border)' }}>
                  <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
                    <MessageSquare size={18} color="var(--color-brand-light)" />
                    Reviews ({getReviews().filter(r => r.businessId === selectedItem.id).length})
                  </h3>

                  <div style={{ background: 'var(--bg-secondary)', padding: '20px', borderRadius: '14px', border: '1px solid var(--glass-border)', marginBottom: '20px' }}>
                    <h4 style={{ marginBottom: '14px', fontWeight: '700', fontSize: '0.9rem' }}>Write a Review</h4>
                    {reviewError && <div style={{ color: 'var(--color-danger)', fontSize: '0.82rem', marginBottom: '10px' }}>{reviewError}</div>}
                    {user ? (
                      <form onSubmit={submitReview}>
                        <div className="form-group">
                          <label className="form-label">Rating</label>
                          <div className="star-rating">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star key={star} size={22} className={`star-icon ${star <= newRating ? 'active' : ''}`}
                                onClick={() => setNewRating(star)} fill={star <= newRating ? '#fbbf24' : 'none'} style={{ cursor: 'pointer' }} />
                            ))}
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Your Comments</label>
                          <textarea rows="3" className="form-input" placeholder="Share your experience..."
                            value={newComment} onChange={(e) => setNewComment(e.target.value)} required
                            style={{ borderRadius: '10px', resize: 'vertical' }}></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm" style={{ borderRadius: '999px', padding: '8px 24px' }}>
                          Submit Review
                        </button>
                      </form>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '10px 0' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '12px' }}>Sign in to leave a review.</p>
                        <button type="button" className="btn btn-secondary btn-sm" style={{ borderRadius: '999px' }} onClick={() => onOpenAuth('login')}>Sign In</button>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {getReviews().filter(r => r.businessId === selectedItem.id).length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No reviews yet — be the first!</div>
                    ) : (
                      getReviews().filter(r => r.businessId === selectedItem.id).map(r => (
                        <div key={r.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div style={{ fontWeight: '700', fontSize: '0.88rem' }}>{r.userName}</div>
                            <div style={{ display: 'flex', gap: '2px' }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star key={star} size={13} fill={star <= r.rating ? '#fbbf24' : 'none'} color={star <= r.rating ? '#fbbf24' : 'var(--text-muted)'} />
                              ))}
                            </div>
                          </div>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.comment}</p>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>{r.timestamp}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}