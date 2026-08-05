import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">

        {/* Brand */}
        <div className="footer__brand">
          <span className="footer__wordmark">
            Restau<span className="footer__wordmark-accent">-RANT</span>
          </span>
          <p className="footer__tagline">
            Honest restaurant reviews for Minneapolis.
            No ads. No algorithms.
          </p>
        </div>

        {/* Nav columns */}
        <div className="footer__nav">
          <div className="footer__col">
            <span className="footer__col-label">Explore</span>
            <Link to="/app" className="footer__link">Discover restaurants</Link>
            <Link to="/for-foodies" className="footer__link">For foodies</Link>
            <Link to="/for-restaurants" className="footer__link">For restaurants</Link>
            <Link to="/app/restaurant/submit" className="footer__link">Add a restaurant</Link>
          </div>

          <div className="footer__col">
            <span className="footer__col-label">Account</span>
            <Link to="/app" className="footer__link">Sign up</Link>
            <Link to="/app/dashboard" className="footer__link">Dashboard</Link>
            <Link to="/app/profile" className="footer__link">My profile</Link>
          </div>

          <div className="footer__col">
            <span className="footer__col-label">Company</span>
            <a href="/legal/restau-rant-terms-of-use.pdf" target="_blank" rel="noopener noreferrer" className="footer__link">Terms of use</a>
            <a href="/legal/restau-rant-privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="footer__link">Privacy policy</a>
            <a
              href="mailto:hello@restau-rant.com"
              className="footer__link"
            >
              Contact us
            </a>
          </div>
        </div>

      </div>

      {/* Bottom bar */}
      <div className="footer__bottom">
        <span className="footer__copy">© {new Date().getFullYear()} Restau-RANT. All rights reserved.</span>
        <a
          href="mailto:hello@restau-rant.com?subject=Bug report"
          className="footer__bug-btn"
        >
          Report a bug
        </a>
      </div>
    </footer>
  )
}
