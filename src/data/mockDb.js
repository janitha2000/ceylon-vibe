// Persistent Mock Database for Ceylon Vibe
// Adjusted for Ceylon Vibe travel planner & business owner journey models

const STORAGE_KEYS = {
  USERS: 'lankavibe_users',
  BUSINESSES: 'lankavibe_businesses',
  EVENTS: 'lankavibe_events', // Handled as Business Posts
  PROMOTIONS: 'lankavibe_promotions',
  QUICK_POSTS: 'lankavibe_quick_posts',
  ATTRACTIONS: 'lankavibe_attractions',
  CATEGORIES: 'lankavibe_categories',
  BUSINESS_TYPES: 'lankavibe_businesstypes',
  LOCATIONS: 'lankavibe_locations', // { district: [cities] }
  PACKAGES: 'lankavibe_packages',
  PAYMENTS: 'lankavibe_payments',
  REVIEWS: 'lankavibe_reviews',
  FAVORITES: 'lankavibe_favorites', // { userId: { businesses: [], events: [] } }
  NOTIFICATIONS: 'lankavibe_notifications',
  ANNOUNCEMENTS: 'lankavibe_announcements',
  CURRENT_USER: 'lankavibe_current_user'
};

const defaultLocations = {
  "Colombo": ["Colombo 7", "Fort", "Mount Lavinia"],
  "Galle": ["Galle Fort", "Unawatuna", "Hikkaduwa"],
  "Matara": ["Mirissa", "Weligama", "Matara Town"],
  "Nuwara Eliya": ["Ella", "Nuwara Eliya Town", "Hatton"],
  "Kandy": ["Kandy Town", "Peradeniya"],
  "Hambantota": ["Hambantota Town", "Tangalle", "Yala"]
};

const defaultCategories = [
  "High Tea", 
  "Lunch/Dinner Buffet", 
  "Dayout Packages", 
  "Special Offer", 
  "Live Entertainment", 
  "Parties", 
  "Places to Visit", 
  "Activities to Do", 
  "BYOB"
];

const defaultBusinessTypes = ["Hotel", "Café", "Event organizers", "Tour guides"];

const defaultPackages = [
  { id: "basic", name: "Basic", price: 0, limits: "1 Post / Ad limit", featured: false },
  { id: "pro", name: "Pro", price: 19, limits: "5 Posts / Ads limit", featured: false },
  { id: "elite", name: "Elite", price: 49, limits: "Unlimited Everything & Featured Badge", featured: true }
];

const defaultUsers = [
  { id: "u1", email: "admin@lankavibe.com", password: "admin123", name: "Suresh Perera (Admin)", role: "admin", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80", status: "active" },
  { id: "u2", email: "owner@ceylontea.com", password: "owner123", name: "Nimal Silva", role: "business", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80", status: "active" },
  { id: "u3", email: "owner@mirissasurf.com", password: "owner123", name: "Hansika Fernando", role: "business", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", status: "active" },
  { id: "u4", email: "traveler@lankavibe.com", password: "traveler123", name: "Jane Smith (Traveler)", role: "user", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80", status: "active", preferences: ["High Tea", "BYOB"] }
];

const defaultBusinesses = [
  {
    id: "b1",
    ownerId: "u2",
    name: "Ceylon Tea Lounge",
    businessType: "Café",
    about: "Experience premium, freshly brewed Sri Lankan Ceylon tea in the misty hills of Nuwara Eliya. We offer curated tea tasting ceremonies, handmade pastries, and historical insights into tea cultivation.",
    services: "High Tea ceremony, Vintage fireplace tea garden, Scones and clotted cream tasting",
    district: "Nuwara Eliya",
    city: "Nuwara Eliya Town",
    phone: "+94 52 222 3456",
    email: "info@ceylontealounge.lk",
    website: "https://ceylontealounge.lk",
    images: [
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80"
    ],
    status: "approved",
    rating: 4.8,
    lat: 6.9697,
    lng: 80.7891,
    subscription: "pro",
    paymentVerified: true
  },
  {
    id: "b2",
    ownerId: "u3",
    name: "Tangalle Beach Resort",
    businessType: "Hotel",
    about: "A beautiful tropical hotel situated on the shores of Tangalle beach in Hambantota. Offering fine dining, pool access, and seaside sunset views.",
    services: "BYOB Beachside BBQ, Seafood buffets, Poolside lounges, Turtle watching excursions",
    district: "Hambantota",
    city: "Tangalle",
    phone: "+94 47 222 8899",
    email: "stay@tangalleresort.lk",
    website: "https://tangalleresort.lk",
    images: [
      "https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=600&q=80"
    ],
    status: "approved",
    rating: 4.9,
    lat: 6.0232,
    lng: 80.7972,
    subscription: "elite",
    paymentVerified: true
  },
  {
    id: "b3",
    ownerId: "u2",
    name: "Ella Safari Guides",
    businessType: "Tour guides",
    about: "Certified wildlife tour guide organizers offering safari trips to Yala and Udawalawe national parks.",
    services: "Yala private jeep safari, Camping gears, Photography gear rental",
    district: "Hambantota",
    city: "Yala",
    phone: "+94 57 222 9900",
    email: "safari@ellasafari.lk",
    website: "https://ellasafaris.lk",
    images: [
      "https://images.unsplash.com/photo-1530521951415-3dbd69e25bb3?auto=format&fit=crop&w=600&q=80"
    ],
    status: "approved",
    rating: 0,
    lat: 6.3687,
    lng: 81.5173,
    subscription: "pro",
    paymentVerified: false
  }
];

const getTodayString = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

const defaultEvents = [
  {
    id: "e1",
    businessId: "b2",
    name: "Sunset BYOB Beachside BBQ",
    category: "BYOB",
    date: getTodayString(0), // Today
    description: "Bring your own bottles and join us on Tangalle beachfront for charcoal lobster, prawn skewers, and a chill acoustic guitar campfire.",
    banner: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    keywords: ["BYOB", "lobster", "campfire", "music", "sunset"],
    status: "approved"
  },
  {
    id: "e2",
    businessId: "b1",
    name: "Colonial Lawn High Tea Masterclass",
    category: "High Tea",
    date: getTodayString(0), // Today
    description: "Enjoy our signature golden tip brews paired with warm raisin scones, cream, and salmon finger sandwiches on our misty English style lawn.",
    banner: "https://images.unsplash.com/photo-1594631252845-29fc4586d517?auto=format&fit=crop&w=600&q=80",
    keywords: ["High Tea", "scones", "Nuwara Eliya", "brews"],
    status: "approved"
  },
  {
    id: "e3",
    businessId: "b2",
    name: "Lobster & Prawn Dinner Buffet",
    category: "Lunch/Dinner Buffet",
    date: getTodayString(3), // Future week
    description: "Unlimited seafood buffet overlooking the Tangalle ocean pool. Live saxophone background accompaniment.",
    banner: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    keywords: ["seafood", "buffet", "dinner", "saxophone"],
    status: "approved"
  },
  {
    id: "e4",
    businessId: "b3",
    name: "Yala National Park Sunset Safari Ride",
    category: "Activities to Do",
    date: getTodayString(1), // Tomorrow
    description: "A private evening safari tour in Yala to witness leopards bathing in local waterholes. Water bottles and binoculars included.",
    banner: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
    keywords: ["safari", "leopard", "wildlife", "jeep"],
    status: "approved"
  }
];

const defaultPromotions = [
  {
    id: "p1",
    businessId: "b1",
    title: "Tea Tasting Happy Hour",
    discount: "20% off High Tea",
    code: "TEATIME20",
    validity: getTodayString(7),
    status: "approved"
  },
  {
    id: "p2",
    businessId: "b2",
    title: "Sunset Pool Dinner Deal",
    discount: "Buy 1 Get 1 Free",
    code: "SUNSETBGF",
    validity: getTodayString(5),
    status: "approved"
  }
];

const defaultReviews = [
  { id: "r1", businessId: "b1", userId: "u4", rating: 5, comment: "Absolutely incredible tea and the scones are to die for!", userName: "Jane Smith", timestamp: getTodayString(-5) }
];

const defaultNotifications = [
  { id: "n1", userId: "u4", title: "Welcome to Ceylon Vibe!", message: "Discover beautiful places and events around Sri Lanka.", timestamp: new Date().toISOString(), read: false }
];

export const initDb = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BUSINESSES)) {
    localStorage.setItem(STORAGE_KEYS.BUSINESSES, JSON.stringify(defaultBusinesses));
  }
  if (!localStorage.getItem(STORAGE_KEYS.EVENTS)) {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(defaultEvents));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOCATIONS)) {
    localStorage.setItem(STORAGE_KEYS.LOCATIONS, JSON.stringify(defaultLocations));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(defaultCategories));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BUSINESS_TYPES)) {
    localStorage.setItem(STORAGE_KEYS.BUSINESS_TYPES, JSON.stringify(defaultBusinessTypes));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PACKAGES)) {
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(defaultPackages));
  }
  if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(defaultReviews));
  }
  if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify({
      "u4": { businesses: ["b1"], events: ["e1"] }
    }));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(defaultNotifications));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([
      { id: "pay1", businessId: "b1", ownerId: "u2", packageName: "Pro", amount: 19, date: getTodayString(-15), verified: true },
      { id: "pay2", businessId: "b2", ownerId: "u3", packageName: "Elite", amount: 49, date: getTodayString(-10), verified: true }
    ]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROMOTIONS)) {
    localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(defaultPromotions));
  }
  if (!localStorage.getItem(STORAGE_KEYS.QUICK_POSTS)) {
    localStorage.setItem(STORAGE_KEYS.QUICK_POSTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify([]));
  }
};

// Database Accessors
export const getDb = (key) => {
  initDb();
  return JSON.parse(localStorage.getItem(key)) || [];
};

export const setDb = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const getCurrentUser = () => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// Custom Database functions
export const getBusinesses = () => getDb(STORAGE_KEYS.BUSINESSES);
export const getEvents = () => getDb(STORAGE_KEYS.EVENTS);
export const getCategories = () => getDb(STORAGE_KEYS.CATEGORIES);
export const getBusinessTypes = () => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.BUSINESS_TYPES)) || defaultBusinessTypes;
};
export const getLocations = () => {
  initDb();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOCATIONS)) || {};
};
export const getPackages = () => getDb(STORAGE_KEYS.PACKAGES);
export const getReviews = () => getDb(STORAGE_KEYS.REVIEWS);
export const getPayments = () => getDb(STORAGE_KEYS.PAYMENTS);
export const getNotifications = () => getDb(STORAGE_KEYS.NOTIFICATIONS);
export const getAnnouncements = () => getDb(STORAGE_KEYS.ANNOUNCEMENTS) || [];
export const getPromotions = () => getDb(STORAGE_KEYS.PROMOTIONS);
export const savePromotion = (promotion) => {
  const promotions = getPromotions();
  const index = promotions.findIndex(p => p.id === promotion.id);
  if (index >= 0) {
    promotions[index] = { ...promotions[index], ...promotion };
  } else {
    promotions.push(promotion);
  }
  setDb(STORAGE_KEYS.PROMOTIONS, promotions);
  return promotion;
};
export const getQuickPosts = () => getDb(STORAGE_KEYS.QUICK_POSTS);
export const saveQuickPost = (post) => {
  const posts = getQuickPosts();
  const index = posts.findIndex(p => p.id === post.id);
  if (index >= 0) {
    posts[index] = { ...posts[index], ...post };
  } else {
    posts.push(post);
  }
  setDb(STORAGE_KEYS.QUICK_POSTS, posts);
  return post;
};
export const addAnnouncement = (announcement) => {
  const announcements = getAnnouncements();
  const newAnnouncement = {
    id: 'a_' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    ...announcement
  };
  announcements.push(newAnnouncement);
  setDb(STORAGE_KEYS.ANNOUNCEMENTS, announcements);
  return newAnnouncement;
};

// Mutators
export const saveBusiness = (business) => {
  const businesses = getBusinesses();
  const index = businesses.findIndex(b => b.id === business.id);
  if (index >= 0) {
    businesses[index] = { ...businesses[index], ...business };
  } else {
    businesses.push(business);
  }
  setDb(STORAGE_KEYS.BUSINESSES, businesses);
  return business;
};

export const deleteEvent = (eventId) => {
  const events = getEvents();
  const updated = events.filter(e => e.id !== eventId);
  setDb(STORAGE_KEYS.EVENTS, updated);
};

export const saveEvent = (event) => {
  const events = getEvents();
  const index = events.findIndex(e => e.id === event.id);
  if (index >= 0) {
    events[index] = { ...events[index], ...event };
  } else {
    events.push(event);
  }
  setDb(STORAGE_KEYS.EVENTS, events);
  return event;
};

export const addReview = (review) => {
  const reviews = getReviews();
  const newReview = {
    id: 'r_' + Math.random().toString(36).substr(2, 9),
    timestamp: getTodayString(0),
    ...review
  };
  reviews.push(newReview);
  setDb(STORAGE_KEYS.REVIEWS, reviews);

  // Recalculate Business Average Rating
  const businesses = getBusinesses();
  const business = businesses.find(b => b.id === review.businessId);
  if (business) {
    const businessReviews = reviews.filter(r => r.businessId === review.businessId);
    const sum = businessReviews.reduce((acc, r) => acc + r.rating, 0);
    business.rating = parseFloat((sum / businessReviews.length).toFixed(1));
    saveBusiness(business);
  }
  return newReview;
};

export const getFavorites = (userId) => {
  initDb();
  const favs = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES)) || {};
  return favs[userId] || { businesses: [], events: [] };
};

export const toggleFavorite = (userId, type, itemId) => {
  initDb();
  const favs = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES)) || {};
  if (!favs[userId]) {
    favs[userId] = { businesses: [], events: [] };
  }
  const arr = favs[userId][type] || [];
  const index = arr.indexOf(itemId);
  if (index >= 0) {
    arr.splice(index, 1);
  } else {
    arr.push(itemId);
  }
  favs[userId][type] = arr;
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
  return favs[userId];
};

export const createNotification = (userId, title, message) => {
  const notifs = getNotifications();
  const newNotif = {
    id: 'n_' + Math.random().toString(36).substr(2, 9),
    userId,
    title,
    message,
    timestamp: new Date().toISOString(),
    read: false
  };
  notifs.push(newNotif);
  setDb(STORAGE_KEYS.NOTIFICATIONS, notifs);
  return newNotif;
};

export const savePayment = (payment) => {
  const payments = getPayments();
  const newPayment = {
    id: 'pay_' + Math.random().toString(36).substr(2, 9),
    date: getTodayString(0),
    verified: false,
    ...payment
  };
  payments.push(newPayment);
  setDb(STORAGE_KEYS.PAYMENTS, payments);
  return newPayment;
};

export const STORAGE = STORAGE_KEYS;
export const getAttractions = () => getDb(STORAGE_KEYS.ATTRACTIONS) || [];
