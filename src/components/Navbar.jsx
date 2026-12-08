import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Menu, X, LayoutDashboard, Sun, Moon, Languages } from 'lucide-react'
import '../styles/Navbar.css'

function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState(() => window.localStorage.getItem('lifelink_user'))
  const [language, setLanguage] = useState(() => window.localStorage.getItem('lifelink_language') || 'en')

  const indianLanguages = [
    { code: 'en', label: 'English' },
    { code: 'as', label: 'Assamese (অসমীয়া)' },
    { code: 'bn', label: 'Bengali (বাংলা)' },
    { code: 'brx', label: 'Bodo (बड़ो)' },
    { code: 'doi', label: 'Dogri (डोगरी)' },
    { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
    { code: 'hi', label: 'Hindi (हिन्दी)' },
    { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
    { code: 'ks', label: 'Kashmiri (कॉशुर)' },
    { code: 'gom', label: 'Konkani (कोंकणी)' },
    { code: 'mai', label: 'Maithili (मैथिली)' },
    { code: 'ml', label: 'Malayalam (മലയാളം)' },
    { code: 'mni-Mtei', label: 'Manipuri / Meitei (মৈতৈলোন্)' },
    { code: 'mr', label: 'Marathi (मराठी)' },
    { code: 'ne', label: 'Nepali (नेपाली)' },
    { code: 'or', label: 'Odia (ଓଡ଼ିଆ)' },
    { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
    { code: 'sa', label: 'Sanskrit (संस्कृतम्)' },
    { code: 'sat', label: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)' },
    { code: 'sd', label: 'Sindhi (سنڌي)' },
    { code: 'ta', label: 'Tamil (தமிழ்)' },
    { code: 'te', label: 'Telugu (తెలుగు)' },
    { code: 'ur', label: 'Urdu (اردو)' }
  ]

  function changeLanguage(nextLanguage) {
    setLanguage(nextLanguage)
    window.localStorage.setItem('lifelink_language', nextLanguage)
    if (nextLanguage === 'en') {
      document.cookie = 'googtrans=/auto/en; path=/'
      document.cookie = `googtrans=/auto/en; path=/; domain=${window.location.hostname}`
      window.location.reload()
      return
    }
    const applyTranslation = () => {
      const select = document.querySelector('.goog-te-combo')
      if (!select) return false
      select.value = nextLanguage
      select.dispatchEvent(new Event('change', { bubbles: true }))
      return true
    }
    if (applyTranslation()) return
    let attempts = 0
    const retry = window.setInterval(() => {
      attempts += 1
      if (applyTranslation() || attempts >= 20) window.clearInterval(retry)
    }, 300)
  }
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const refresh = () => setUser(window.localStorage.getItem('lifelink_user'))
    window.addEventListener('lifelink-auth-change', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('lifelink-auth-change', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  function closeMenu() { setOpen(false) }

  function goToHomeSection(id) {
    closeMenu()
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      navigate(`/#${id}`)
    }
  }

  function handleDashboard() {
    closeMenu()
    if (user) navigate('/dashboard')
    else navigate('/login', { state: { from: '/dashboard' } })
  }

  function handleGetStarted() {
    closeMenu()
    navigate('/start')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <Activity size={22} color="#0F4C81" strokeWidth={1.7} />
          Life<span>Link</span>
        </NavLink>

        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <button type="button" onClick={() => goToHomeSection('about')}>About</button>
          <button type="button" onClick={() => goToHomeSection('how-it-works')}>How It Works</button>
        </nav>

        <div className="navbar-actions">
          <label className="language-picker" aria-label="Choose website language">
            <Languages size={16} />
            <select value={language} onChange={(event) => changeLanguage(event.target.value)} aria-label="Website language">
              {indianLanguages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
            </select>
          </label>
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
          </button>
          <button type="button" onClick={handleDashboard} className="btn btn-outline"><LayoutDashboard size={16} /> Dashboard</button>
          <button type="button" onClick={handleGetStarted} className="btn btn-pulse">Get Started</button>
        </div>

        <button className="navbar-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className={`container navbar-mobile ${open ? 'open' : ''}`}>
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <button type="button" onClick={() => goToHomeSection('about')}>About</button>
        <button type="button" onClick={() => goToHomeSection('how-it-works')}>How It Works</button>
        <label className="language-picker language-picker-mobile">
          <Languages size={16} />
          <select value={language} onChange={(event) => changeLanguage(event.target.value)} aria-label="Website language">
            {indianLanguages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </label>
        <button type="button" className="mobile-theme-toggle" onClick={onToggleTheme}>
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          {theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        </button>
        <button type="button" onClick={handleDashboard}>Dashboard</button>
        <button type="button" onClick={handleGetStarted}>Get Started</button>
      </div>
    </header>
  )
}

export default Navbar
