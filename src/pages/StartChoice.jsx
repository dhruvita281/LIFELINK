import { ArrowRight, HeartHandshake, LifeBuoy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import '../styles/StartChoice.css'

function StartChoice() {
  const navigate = useNavigate()
  const user = window.localStorage.getItem('lifelink_user')

  function handleGetHelp() {
    if (user) navigate('/resources')
    else navigate('/login', { state: { from: '/resources' } })
  }

  function handleHelpOthers() {
    navigate('/donate-blood')
  }

  return (
    <main className="start-choice-page">
      <section className="container page-section">
        <div className="start-choice-intro">
          <span className="section-kicker">GET STARTED WITH LIFELINK</span>
          <h1 className="page-heading">How can we help you today?</h1>
          <p className="page-subtext">Choose whether you need emergency resources or want to help someone in your community.</p>
        </div>

        <div className="start-choice-grid">
          <button type="button" className="card start-choice-card" onClick={handleGetHelp}>
            <span className="start-choice-icon blue"><LifeBuoy size={26} /></span>
            <span className="start-choice-title">I want to get help</span>
            <span className="start-choice-desc">Find blood, hospitals, medicines, ambulances and medical equipment.</span>
            <span className="start-choice-action">Find resources <ArrowRight size={17} /></span>
          </button>

          <button type="button" className="card start-choice-card" onClick={handleHelpOthers}>
            <span className="start-choice-icon red"><HeartHandshake size={26} /></span>
            <span className="start-choice-title">I want to help</span>
            <span className="start-choice-desc">Donate blood and become part of the LifeLink community.</span>
            <span className="start-choice-action">Donate blood <ArrowRight size={17} /></span>
          </button>
        </div>
      </section>
    </main>
  )
}

export default StartChoice
