import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import './SupportPage.css'

const FAQ = [
  {
    q: 'How do I report a review or a user?',
    a: 'Open the restaurant page, find the rant, and tap Report under it (you must be signed in). You can also report a user from their profile. Choose a reason and send it. Our team reviews every report, typically within 24 hours, and removes content that breaks our Terms.',
  },
  {
    q: 'How do I block someone?',
    a: 'Tap Block under any rant or on a user\u2019s profile. Their rants are hidden everywhere in the app. You can unblock them at the bottom of your own profile.',
  },
  {
    q: 'How do I delete my account?',
    a: 'Go to Profile, scroll to the bottom and tap Delete my account. Your profile, rants and points are permanently removed. If you have an active subscription, email us and we will cancel it and delete your account for you.',
  },
  {
    q: 'How do points and tiers work?',
    a: 'Every rant earns points, with more for longer reviews, photos and being the first to review a place or neighborhood. See the full list on the Tiers & points page.',
    link: { to: '/tiers', label: 'Tiers & points' },
  },
  {
    q: 'I own a restaurant. How do I claim my listing?',
    a: 'Find your restaurant, tap Claim listing, and follow the steps. We verify that your email matches your restaurant\u2019s website. If that does not work for you, email us and we will help.',
    link: { to: '/for-restaurants', label: 'For restaurants' },
  },
  {
    q: 'I can\u2019t sign in or didn\u2019t get my confirmation email.',
    a: 'Check your spam folder first. You can request a new confirmation or password reset email from the sign-in screen. Still stuck? Email us from the address you signed up with.',
  },
]

export default function SupportPage() {
  useSEO({
    title: 'Support | Restau-RANT',
    description: 'Get help with Restau-RANT: reporting content, blocking users, deleting your account, points and tiers, and claiming a restaurant listing.',
  })

  return (
    <div className="support-page">
      <header className="support-hero">
        <div className="support-hero__eyebrow">Support</div>
        <h1 className="support-hero__title">How can we help?</h1>
        <p className="support-hero__sub">
          Questions, bugs or a review that shouldn&rsquo;t be here? We read every message.
        </p>
        <a className="support-hero__cta" href="mailto:hello@restau-rant.com?subject=Restau-RANT support">
          Email hello@restau-rant.com
        </a>
      </header>

      <section aria-labelledby="support-faq">
        <h2 id="support-faq" className="support-section__title">Common questions</h2>
        <div className="support-faq">
          {FAQ.map(item => (
            <details key={item.q} className="support-faq__item">
              <summary className="support-faq__q">{item.q}</summary>
              <p className="support-faq__a">
                {item.a}
                {item.link && <> <Link to={item.link.to}>{item.link.label} &rarr;</Link></>}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="support-contact">
        <h2 id="support-contact" className="support-section__title">Other ways to reach us</h2>
        <ul className="support-contact">
          <li><strong>General and bugs:</strong> <a href="mailto:hello@restau-rant.com">hello@restau-rant.com</a></li>
          <li><strong>Legal, appeals and takedown requests:</strong> <a href="mailto:legal@restau-rant.com">legal@restau-rant.com</a></li>
        </ul>
        <p className="support-links">
          <a href="/legal/restau-rant-terms-of-use.pdf" target="_blank" rel="noopener noreferrer">Terms of Use</a>
          {' \u00b7 '}
          <a href="/legal/restau-rant-privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        </p>
      </section>
    </div>
  )
}
