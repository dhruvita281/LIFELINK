import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import BloodRequests from './pages/BloodRequests.jsx'
import Hospitals from './pages/Hospitals.jsx'
import Medicines from './pages/Medicines.jsx'
import Equipment from './pages/Equipment.jsx'
import Resources from './pages/Resources.jsx'
import Ambulance from './pages/Ambulance.jsx'
import Profile from './pages/Profile.jsx'
import NotFound from './pages/NotFound.jsx'
import StartChoice from './pages/StartChoice.jsx'
import DonateBlood from './pages/DonateBlood.jsx'

function App() {
  const [theme, setTheme] = useState(() => window.localStorage.getItem('lifelink_theme') || 'light')

  useEffect(() => {
    // Load Google's free website translation widget once; no API key is required.
    if (!document.getElementById('lifelink-google-translate')) {
      window.googleTranslateElementInit = () => {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'as,bn,brx,doi,gu,hi,kn,ks,gom,mai,ml,mni-Mtei,mr,ne,or,pa,sa,sat,sd,ta,te,ur',
            autoDisplay: false
          }, 'google_translate_element')
          const savedLanguage = window.localStorage.getItem('lifelink_language')
          if (savedLanguage && savedLanguage !== 'en') {
            window.setTimeout(() => {
              const selector = document.querySelector('.goog-te-combo')
              if (selector) {
                selector.value = savedLanguage
                selector.dispatchEvent(new Event('change', { bubbles: true }))
              }
            }, 500)
          }
        }
      }
      const script = document.createElement('script')
      script.id = 'lifelink-google-translate'
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)
    }
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('lifelink_theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light')
  }

  return (
    <div className="app-shell">
      <div id="google_translate_element" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', top: 0 }} />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/start" element={<StartChoice />} />
        <Route path="/resources" element={<ProtectedRoute><Resources /></ProtectedRoute>} />
        <Route path="/blood-requests" element={<BloodRequests />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/medicines" element={<Medicines />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/ambulance" element={<Ambulance />} />
        <Route path="/donate-blood" element={<DonateBlood />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
