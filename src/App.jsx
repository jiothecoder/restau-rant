import { Routes, Route, Navigate } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import Navbar from './components/layout/Navbar'
import PreviewBanner from './components/layout/PreviewBanner'
import Footer from './components/layout/Footer'
import HomePage from './pages/HomePage'
import RestaurantPage from './pages/RestaurantPage'
import ProfilePage from './pages/ProfilePage'
import SearchPage from './pages/SearchPage'
import ClaimPage from './pages/ClaimPage'
import ClaimVerifyPage from './pages/ClaimVerifyPage'
import DashboardPage from './pages/DashboardPage'
import AuthCallbackPage from './pages/AuthCallbackPage'
import AuthResetPage from './pages/AuthResetPage'
import AuthConfirmPage from './pages/AuthConfirmPage'
import RestaurantSubmitPage from './pages/RestaurantSubmitPage'
import DemoDashboardPage from './pages/DemoDashboardPage'
import ComingSoonPage from './pages/ComingSoonPage'
import ForFoodiesPage from './pages/ForFoodiesPage'
import ForRestaurantsPage from './pages/ForRestaurantsPage'
import SupportPage from './pages/SupportPage'
import DeleteAccountPage from './pages/DeleteAccountPage'
import TiersPage from './pages/TiersPage'
import BottomNav from './components/BottomNav'

function App() {
  return (
    <>
      <ScrollToTop />
      <PreviewBanner />
      <Routes>
        <Route path="/coming-soon"     element={<ComingSoonPage />} />

        {/* ── Auth (no navbar, no footer) ── */}
        <Route path="/auth/callback"   element={<AuthCallbackPage />} />
        <Route path="/auth/reset"      element={<AuthResetPage />} />
        <Route path="/auth/confirm"    element={<AuthConfirmPage />} />

        {/* ── Full app ── */}
        <Route path="/*" element={
          <>
            <Navbar />
            <main style={{ paddingTop: 'calc(var(--navbar-height) + var(--preview-banner-height, 0px))' }}>
              <Routes>
                <Route path="/"                       element={<HomePage />} />
                <Route path="/app"                    element={<Navigate to="/" replace />} />
                <Route path="/restaurant/submit"      element={<RestaurantSubmitPage />} />
                <Route path="/restaurant/:slug"       element={<RestaurantPage />} />
                <Route path="/profile"                element={<ProfilePage />} />
                <Route path="/profile/:userId"        element={<ProfilePage />} />
                <Route path="/search"                 element={<SearchPage />} />
                <Route path="/my-reviews"             element={<Navigate to="/profile" replace />} />
                <Route path="/claim/:slug"            element={<ClaimPage />} />
                <Route path="/claim-verify"           element={<ClaimVerifyPage />} />
                <Route path="/dashboard"              element={<DashboardPage />} />
                <Route path="/demo"                   element={<DemoDashboardPage />} />
                <Route path="/for-foodies"            element={<ForFoodiesPage />} />
                <Route path="/for-restaurants"        element={<ForRestaurantsPage />} />
                <Route path="/tiers"                  element={<TiersPage />} />
                <Route path="/support"                element={<SupportPage />} />
                <Route path="/delete-account"         element={<DeleteAccountPage />} />
              </Routes>
            </main>
            <Footer />
            <BottomNav />
          </>
        } />
      </Routes>
    </>
  )
}

export default App
