import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import './SupportPage.css'

export default function DeleteAccountPage() {
  useSEO({
    title: 'Delete your account | Restau-RANT',
    description: 'How to delete your Restau-RANT account and data, in the app or by email.',
  })

  return (
    <div className="support-page">
      <header className="support-hero">
        <div className="support-hero__eyebrow">Account</div>
        <h1 className="support-hero__title">Delete your account</h1>
        <p className="support-hero__sub">
          You can delete your Restau-RANT account and its data at any time.
        </p>
      </header>

      <section>
        <h2 className="support-section__title">In the app or on the website</h2>
        <ol className="support-contact" style={{ listStyle: 'decimal', paddingLeft: '1.25rem' }}>
          <li>Sign in and open <strong>Profile</strong>.</li>
          <li>Scroll to the bottom and tap <strong>Delete my account</strong>.</li>
          <li>Type DELETE to confirm.</li>
        </ol>
      </section>

      <section>
        <h2 className="support-section__title">What gets deleted</h2>
        <p className="support-faq__a">
          Your profile (username, bio, photos), your rants and ratings, your points and tier,
          your helpful votes, reports and blocks, and your sign-in. Any restaurant listing you
          claimed is released. This cannot be undone. Photos stored with your rants may take a
          short time to be removed from our storage.
        </p>
      </section>

      <section>
        <h2 className="support-section__title">Can&rsquo;t sign in?</h2>
        <p className="support-faq__a">
          Email <a href="mailto:hello@restau-rant.com?subject=Delete my account">hello@restau-rant.com</a> from
          the address on your account with the subject &ldquo;Delete my account&rdquo; and we will delete it
          for you. If you have a paid subscription, we will cancel it first.
        </p>
        <p className="support-links"><Link to="/support">&larr; Back to support</Link></p>
      </section>
    </div>
  )
}
