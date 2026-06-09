import { useState } from 'react';
import { X, LogIn, UserPlus, ShieldAlert, Key } from 'lucide-react';
import { getDb, setDb, setCurrentUser, STORAGE } from '../data/mockDb';

export default function AuthModal({ isOpen, onClose, onSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode); // 'login', 'register-user', 'register-business', 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    const users = getDb(STORAGE.USERS);
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      setError('Invalid email or password.');
      return;
    }
    
    if (user.status === 'suspended') {
      setError('Your account is suspended. Contact administration.');
      return;
    }

    setCurrentUser(user);
    onSuccess(user);
    onClose();
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const users = getDb(STORAGE.USERS);
    if (users.find(u => u.email === email)) {
      setError('Email already exists.');
      return;
    }

    const newRole = mode === 'register-business' ? 'business' : 'user';
    const newUser = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      email,
      password,
      name,
      role: newRole,
      avatar: avatar || `https://images.unsplash.com/photo-${newRole === 'business' ? '1507003211169-0a1dd7228f2d' : '1438761681033-6461ffad8d80'}?auto=format&fit=crop&w=150&q=80`,
      status: 'active',
      preferences: []
    };

    users.push(newUser);
    setDb(STORAGE.USERS, users);
    setCurrentUser(newUser);

    // If business owner, also create a shell business profile automatically
    if (newRole === 'business') {
      const businesses = getDb(STORAGE.BUSINESSES);
      const newBiz = {
        id: 'b_' + Math.random().toString(36).substr(2, 9),
        ownerId: newUser.id,
        name: `${name}'s Venture`,
        category: 'Dining',
        description: 'Provide details about your business here.',
        district: 'Colombo',
        city: 'Fort',
        phone: '',
        email: email,
        website: '',
        images: ['https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=600&q=80'],
        status: 'pending',
        rating: 0,
        lat: 6.9271,
        lng: 79.8612,
        subscription: 'basic',
        paymentVerified: false
      };
      businesses.push(newBiz);
      setDb(STORAGE.BUSINESSES, businesses);
    }

    onSuccess(newUser);
    onClose();
  };

  const handleReset = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email) {
      setError('Please enter your email.');
      return;
    }

    const users = getDb(STORAGE.USERS);
    const user = users.find(u => u.email === email);

    if (!user) {
      setError('No account found with this email.');
      return;
    }

    // Mock reset success
    setSuccessMsg(`Password reset link sent to ${email}. Check your inbox!`);
    setTimeout(() => {
      setMode('login');
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {mode === 'login' && 'Secure Login'}
            {mode === 'register-user' && 'Create Traveler Account'}
            {mode === 'register-business' && 'Create Business Account'}
            {mode === 'reset' && 'Reset Password'}
          </h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="badge badge-rejected" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              <ShieldAlert size={16} /> {error}
            </div>
          )}

          {successMsg && (
            <div className="badge badge-approved" style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '8px' }}>
              {successMsg}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <LogIn size={18} /> Sign In
              </button>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <span className="nav-link" onClick={() => setMode('reset')} style={{ display: 'block', marginBottom: '8px' }}>
                  Forgot password? Recover here
                </span>
                <div>Don't have an account?</div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMode('register-user')}>
                    As Traveler
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMode('register-business')}>
                    As Business
                  </button>
                </div>
              </div>
            </form>
          )}

          {(mode === 'register-user' || mode === 'register-business') && (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label">Profile Photo</label>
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
                  style={{ marginBottom: '10px' }}
                />
                {avatar && (
                  <div style={{ marginBottom: '12px' }}>
                    <img src={avatar} alt="preview" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-brand-light)' }} />
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Create password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                <UserPlus size={18} /> Register Now
              </button>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Already have an account?{' '}
                <span className="nav-link" onClick={() => { setMode('login'); setAvatar(''); }} style={{ fontWeight: 'bold' }}>
                  Login here
                </span>
              </div>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Key size={18} /> Send Reset Link
              </button>
              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.875rem' }}>
                <span className="nav-link" onClick={() => setMode('login')}>
                  Back to login
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
