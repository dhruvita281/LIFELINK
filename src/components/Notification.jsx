import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import '../styles/Notification.css'

function Notification({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  if (!message) return null

  return (
    <div className="notification">
      <CheckCircle2 size={18} color="#2DD4BF" strokeWidth={1.5} />
      {message}
    </div>
  )
}

export default Notification
