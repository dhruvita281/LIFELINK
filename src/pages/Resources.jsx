import { ArrowRight, Building2, Droplet, HeartHandshake, Pill, Siren, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/Resources.css'

function Resources() {
  const services = [
    { icon: Droplet, title: 'Find Blood', desc: 'Search compatible donors and create an urgent blood request.', to: '/blood-requests', tone: 'red' },
    { icon: Building2, title: 'Find Hospitals', desc: 'Find hospitals, emergency care services and contact information.', to: '/hospitals', tone: 'blue' },
    { icon: Pill, title: 'Find Medicines', desc: 'Check nearby pharmacies and medicine stock information.', to: '/medicines', tone: 'violet' },
    { icon: Siren, title: 'Ambulance', desc: 'Find available ambulance services and contact them directly.', to: '/ambulance', tone: 'orange' },
    { icon: Wrench, title: 'Medical Equipment', desc: 'Find available medical equipment and contact the provider.', to: '/equipment', tone: 'green' }
  ]

  return (
    <main className="container page-section resources-page">
      <section className="resources-intro">
        <span className="section-kicker">LIFELINK RESOURCES</span>
        <h1 className="page-heading">What do you need help with?</h1>
        <p className="page-subtext">Choose a resource below to find information, make a request or connect with the right provider.</p>
      </section>

      <section className="resources-grid" aria-label="Emergency resources">
        {services.map(({ icon: Icon, title, desc, to, tone }) => (
          <Link key={title} to={to} className="card resource-card">
            <div className={`service-icon ${tone}`}><Icon size={22} /></div>
            <div className="resource-title-row"><span>{title}</span><ArrowRight size={17} /></div>
            <p>{desc}</p>
            <span className="resource-action">Open resource</span>
          </Link>
        ))}
      </section>
    </main>
  )
}

export default Resources
