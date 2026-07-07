import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { login, registerClient } from '../api';
import './LoginPage.css';

export default function LoginPage({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState(location.state?.message || '');
  const [success, setSuccess] = useState('');

  // Login form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration fields (Client only)
  const [regEmail, setRegEmail] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setError(location.state.message);
    }
  }, [location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const data = await login(email, password);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setSuccess('Logged in successfully!');
      const destination = data.user.role === 'VENDOR'
        ? '/vendor/dashboard'
        : data.user.role === 'ADMIN'
          ? '/admin/dashboard'
          : '/client/home';
      setTimeout(() => navigate(destination), 1000);
    } catch (err) {
      setError(err.message || 'Login failed.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const emailPrefix = regEmail.split('@')[0];
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const generatedUsername = `${emailPrefix}_${randomSuffix}`;

      const clientData = {
        email: regEmail,
        username: generatedUsername,
        first_name: regFirstName,
        last_name: regLastName,
        phone_number: regPhone,
        password: regPassword,
        password2: regPassword,
      };

      await registerClient(clientData);
      setSuccess('Registration successful! You can now log in.');
      setIsLogin(true);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth-page-split">
      
      {/* Left side: Premium Backdrop Image & Brand Taglines */}
      <div className="auth-image-side">
        <div className="image-side-overlay" />
        <div className="image-side-content">
          <Link to="/" className="navbar-logo">
            <img src="/logo.png" alt="E-IHUZE" className="logo-img" />
            <div className="logo-tagline">
              <span className="tagline-brand"><span className="text-green-e">E</span>-IHUZE</span>
              <span className="tagline-main">CONNECT • <span className="text-green">BOOK</span> • GROW</span>
              <span className="tagline-sub">All Services. One Place</span>
            </div>
          </Link>
          
          <div className="left-side-tagline-block">
            <h1 className="left-side-heading">
              <span className="highlight-green">Connect.</span> Book. Grow.
            </h1>
          </div>
        </div>
      </div>

      {/* Right side: Scrollable Form container */}
      <div className="auth-form-side">
        <div className="form-side-container">
          
          <div className="back-to-home-link">
            <Link to="/">← Back to homepage</Link>
          </div>

          <div className="auth-card-split">
            <h2 className="auth-title">
              {isLogin ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="auth-subtitle">
              {isLogin 
                ? 'Sign in to your client account' 
                : 'Register as a client to start booking vendors'}
            </p>

            {error && <div className="auth-alert error">{error}</div>}
            {success && <div className="auth-alert success">{success}</div>}

            {isLogin ? (
              <form className="auth-form" onSubmit={handleLogin}>
                <div className="form-group">
                  <label>Email address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <div className="label-row">
                    <label>Password</label>
                    <span onClick={() => alert("Password recovery is simulated for development.")} className="forgot-pwd-link">Forgot password?</span>
                  </div>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="••••••••••••" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary auth-submit">
                  Sign in
                </button>

                <div className="social-login-separator">
                  <span>or</span>
                </div>

                <button type="button" className="btn btn-outline google-auth-btn" onClick={() => alert("Google Authentication is currently not configured for local development.")}>
                  <svg className="google-icon" viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>

                <p className="auth-switch">
                  Don't have an account? <span onClick={() => setIsLogin(false)}>Sign up</span>
                </p>

                <div className="admin-help-text">
                  Trouble signing in? Contact your administrator.
                </div>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleRegister}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>First name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={regFirstName}
                      onChange={e => setRegFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={regLastName}
                      onChange={e => setRegLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone number</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="+250788000000" 
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="Minimum 8 characters"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary auth-submit">
                  Sign up
                </button>

                <div className="social-login-separator">
                  <span>or</span>
                </div>

                <button type="button" className="btn btn-outline google-auth-btn" onClick={() => alert("Google Authentication is currently not configured for local development.")}>
                  <svg className="google-icon" viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>

                <div className="partner-info-box glass">
                  <h4>Are you a Service Provider?</h4>
                  <p>
                    To join E-Ihuze as a partner, please reach out to our team at <a href="mailto:partner@e-ihuze.rw">partner@e-ihuze.rw</a>. Our administrator will review and provision your verified vendor account.
                  </p>
                </div>

                <p className="auth-switch">
                  Already have an account? <span onClick={() => setIsLogin(true)}>Sign in</span>
                </p>
              </form>
            )}
          </div>

        </div>
      </div>
      
    </div>
  );
}
