import { Building2, Droplet, LogOut, Pill, Siren } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Profile.css'

function Profile() {
  const navigate = useNavigate()
  const user = JSON.parse(window.localStorage.getItem('lifelink_user') || '{}')

  function handleLogout() {
    window.localStorage.removeItem('lifelink_user')
    window.dispatchEvent(new Event('lifelink-auth-change'))
    navigate('/login', { replace: true })
  }

  const actions = [
    { icon: Droplet, label: 'Find Blood', to: '/blood-requests', tone: 'red' },
    { icon: Building2, label: 'Find Hospitals', to: '/hospitals', tone: 'blue' },
    { icon: Pill, label: 'Find Medicines', to: '/medicines', tone: 'violet' },
    { icon: Siren, label: 'Find Ambulance', to: '/ambulance', tone: 'orange' }
  ]

  return (
    <main className="container page-section profile-page">
      <div className="profile-heading">
        <div>
          <span className="section-kicker">YOUR LIFELINK</span>
          <h1 className="page-heading">Profile</h1>
          <p className="page-subtext">Your account details and quick access to emergency resources.</p>
        </div>
      </div>

      <div className="profile-layout">
        <div className="card profile-card">
          <div className="profile-row"><span className="profile-label">Name</span><span className="profile-value">{user.name || 'Not set'}</span></div>
          <div className="profile-row"><span className="profile-label">Email</span><span className="profile-value">{user.email || 'Not set'}</span></div>
          <div className="profile-row"><span className="profile-label">Phone</span><span className="profile-value">{user.phone || 'Not set'}</span></div>
          <div className="profile-row"><span className="profile-label">City</span><span className="profile-value">{user.city || 'Not set'}</span></div>
          <div className="profile-row"><span className="profile-label">Blood group</span><span className="profile-value">{user.bloodGroup || 'Not set'}</span></div>
          <div className="profile-row"><span className="profile-label">Blood donor</span><span className="profile-value">{user.isBloodDonor ? 'Registered' : 'Not registered'}</span></div>
          <button className="btn btn-outline profile-logout" onClick={handleLogout}><LogOut size={16} strokeWidth={1.5} /> Log out</button>
        </div>

        <div>
          <div className="profile-actions-heading"><h2>Quick access</h2><p>Go directly to the resource you need.</p></div>
          <div className="profile-actions-grid">
            {actions.map(({ icon: Icon, label, to, tone }) => (
              <Link key={label} to={to} className="card profile-action-card"><span className={`profile-action-icon ${tone}`}><Icon size={20} /></span><span>{label}</span></Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

export default Profile
