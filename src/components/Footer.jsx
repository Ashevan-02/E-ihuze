import './Footer.css';

const LINKS = ['About', 'Blog', 'Help Center', 'Privacy', 'Terms'];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          {/* Brand */}
          <div className="footer-brand">
            <a href="/" className="footer-logo-link">
              <img src="/logo.png" alt="E-IHUZE" className="footer-logo" />
              <div className="footer-logo-tagline">
                <span className="footer-tagline-brand"><span className="text-green-e">E</span>-IHUZE</span>
                <span className="footer-tagline-main">CONNECT • <span className="text-green">BOOK</span> • GROW</span>
                <span className="footer-tagline-sub">All Services. One Place</span>
              </div>
            </a>
            <p className="footer-tagline">Connecting clients with the best service providers across Rwanda.</p>
            <div className="footer-socials">
              <a href="#" className="social-icon" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="#" className="social-icon" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              <a href="#" className="social-icon" aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
              </a>
            </div>
          </div>

          {/* Links + Subscribe on the right */}
          <div className="footer-right">
            <nav className="footer-nav">
              {LINKS.map(link => (
                <a key={link} href="#" className="footer-nav-link">{link}</a>
              ))}
            </nav>
            <form className="footer-nl-form" onSubmit={e => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="footer-nl-input"
              />
              <button type="submit" className="footer-nl-btn">Subscribe</button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 E-IHUZE. Made in Rwanda.</p>
        </div>
      </div>
    </footer>
  );
}
