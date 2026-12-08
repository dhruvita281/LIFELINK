import { Navigate, useLocation } from 'react-router-dom'

function hasAuthenticatedSession() {
  try {
    const user = JSON.parse(window.localStorage.getItem('lifelink_user') || 'null')
    return Boolean(user && typeof user === 'object' && user.email)
  } catch {
    return false
  }
}

function ProtectedRoute({ children }) {
  const location = useLocation()

  // No valid session means protected pages (such as /dashboard) send the
  // visitor to Login. Unknown URLs are handled separately by App's * route,
  // so a nonexistent protected-looking URL still displays the 404 page.
  if (!hasAuthenticatedSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

export default ProtectedRoute
