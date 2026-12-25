import { Routes, Route } from 'react-router-dom'
import NotFound from './pages/NotFound'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Community from './pages/Community'
import Articles from './pages/Articles'
import ArticleDetail from './pages/ArticleDetail'
import Contact from './pages/Contact'
import Volunteer from './pages/Volunteer'
import Donate from './pages/Donate'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AuthCallback from './pages/AuthCallback'
import CourtRulings from './pages/CourtRulings'
import AdminGrants from './pages/AdminGrants'
import AdminHub from './pages/admin/AdminHub'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminUserDetail from './pages/admin/AdminUserDetail'
import Profile from './pages/Profile'
import Cart from './pages/Cart'
import Chat from './pages/Chat'
import Groups from './pages/Groups'
import Research from './pages/Research'
import Guides from './pages/Guides'
import Media from './pages/Media'
import Emergency from './pages/Emergency'

export default function App() {
  return (
    <Routes>
      {/* Auth — no layout */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Full-screen pages — no layout */}
      <Route path="/chat" element={<Chat />} />
      <Route path="/chat/:id" element={<Chat />} />

      {/* Admin — no layout */}
      <Route path="/admin" element={<AdminHub />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/users/:id" element={<AdminUserDetail />} />
      <Route path="/admin/grants" element={<AdminGrants />} />

      {/* Public pages — with layout */}
      <Route
        path="/*"
        element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/community" element={<Community />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/articles/:id" element={<ArticleDetail />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/volunteer" element={<Volunteer />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/court-rulings" element={<CourtRulings />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/research" element={<Research />} />
              <Route path="/guides" element={<Guides />} />
              <Route path="/media" element={<Media />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/cart" element={<Cart />} />
              <Route
                path="*"
                element={<NotFound />}
              />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  )
}
