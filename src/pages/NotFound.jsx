import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <main className="container page-section" style={{ textAlign: 'center' }}>
      <h1 className="page-heading">404 — Page not found</h1>
      <p className="page-subtext">The URL may be incorrect, or the page may no longer exist.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </main>
  )
}

export default NotFound
