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
            <Link to="/" className="footer__link">Browse restaurants</Link>
            <Link to="/restaurant/submit" className="footer__link">Add a restaurant</Link>
            <Link to="/tiers" className="footer__link">Tiers &amp; points</Link>
            <Link to="/for-foodies" className="footer__link">For foodies</Link>
            <Link to="/for-restaurants" className="footer__link">For restaurants</Link>
          </div>

          <div className="footer__col">
            <span className="footer__col-label">Account</span>
            <Link to="/profile" className="footer__link">My profile</Link>
            <Link to="/dashboard" className="footer__link">Restaurant dashboard</Link>
          </div>

          <div className="footer__col">
            <span className="footer__col-label">Company</span>
            <a href="/legal/restau-rant-terms-of-use.pdf" target="_blank" rel="noopener noreferrer" className="footer__link">Terms of use</a>
            <a href="/legal/restau-rant-privacy-policy.pdf" target="_blank" rel="noopener noreferrer" className="footer__link">Privacy policy</a>
            <Link to="/support" className="footer__link">Support</Link>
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
