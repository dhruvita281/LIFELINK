import { Activity, ArrowUpRight, HeartPulse, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../styles/Footer.css'

function Footer() {
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand-column">
          <div className="footer-brand"><Activity size={21} /> Life<span>Link</span></div>
          <p className="footer-copy">A community coordination platform prototype for faster access to emergency resources.</p>
          <div className="footer-trust"><ShieldCheck size={15} /> Coordination-first & privacy-conscious</div>
        </div>
        <div className="footer-column">
          <h3>Explore</h3>
          <button type="button" onClick={() => { window.location.href = '/#about' }}>About</button>
          <button type="button" onClick={() => { window.location.href = '/#how-it-works' }}>How It Works</button>
          <Link to="/resources">Resources</Link>
          <Link to="/profile">Dashboard</Link>
        </div>
        <div className="footer-column">
          <h3>Resources</h3>
          <Link to="/blood-requests">Find Blood</Link>
          <Link to="/hospitals">Find Hospitals</Link>
          <Link to="/medicines">Find Medicines</Link>
          <Link to="/ambulance">Ambulance</Link>
          <Link to="/equipment">Medical Equipment</Link>
          <Link to="/donate-blood">Donate Blood</Link>
        </div>
        <div className="footer-emergency">
          <div className="footer-emergency-icon"><HeartPulse size={20} /></div>
          <strong>Need urgent medical help?</strong>
          <p>LifeLink is a coordination tool and does not replace local emergency services or medical professionals.</p>
          <button type="button" className="footer-top" onClick={scrollToTop}>Back to top <ArrowUpRight size={14} /></button>
        </div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} LifeLink</span><span><ShieldCheck size={14} /> Prototype project · Not a substitute for emergency services.</span></div>
    </footer>
  )
}

export default Footer
