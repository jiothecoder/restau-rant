import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import PreviewBanner from './components/layout/PreviewBanner'
import HomePage from './pages/HomePage'
import RestaurantPage from './pages/RestaurantPage'
import ProfilePage from './pages/ProfilePage'
import SearchPage from './pages/SearchPage'
import ClaimPage from './pages/ClaimPage'
import DashboardPage from './pages/DashboardPage'
import AuthCallbackPage from './pages/AuthCallbackPage'
import AuthResetPage from './pages/AuthResetPage'
import RestaurantSubmitPage from './pages/RestaurantSubmitPage'
import DemoDashboardPage from './pages/DemoDashboardPage'
import ComingSoonPage from './pages/ComingSoonPage'
import ForFoodiesPage from './pages/ForFoodiesPage'
import ForRestaurantsPage from './pages/ForRestaurantsPage'

function App() {
  return (
    <>
      <PreviewBanner />
    <Routes>
      {/* ── Coming soon (no app navbar) ── */}
      <Route path="/"                element={<ComingSoonPage />} />
      <Route path="/coming-soon"     element={<ComingSoonPage />} />
      <Route path="/for-foodies"     element={<ForFoodiesPage />} />
      <Route path="/for-restaurants" element={<ForRestaurantsPage />} />

      {/* ── Auth (no navbar) ── */}
      <Route path="/auth/callback"   element={<AuthCallbackPage />} />
      <Route path="/auth/reset"      element={<AuthResetPage />} />

      {/* ── Full app ── */}
      <Route path="/*" element={
        <>
          <Navbar />
          <main style={{ paddingTop: 'calc(var(--navbar-height) + var(--preview-banner-height, 0px))' }}>
            <Routes>
              <Route path="/app"                    element={<HomePage />} />
              <Route path="/restaurant/submit"      element={<RestaurantSubmitPage />} />
              <Route path="/restaurant/:slug"       element={<RestaurantPage />} />
              <Route path="/profile"                element={<ProfilePage />} />
              <Route path="/profile/:userId"        element={<ProfilePage />} />
              <Route path="/search"                 element={<SearchPage />} />
              <Route path="/my-reviews"             element={<Navigate to="/profile" replace />} />
              <Route path="/claim/:slug"            element={<ClaimPage />} />
              <Route path="/dashboard"              element={<DashboardPage />} />
              <Route path="/demo"                   element={<DemoDashboardPage />} />
            </Routes>
          </main>
        </>
      } />
    </Routes>
    </>
  )
}

export default App