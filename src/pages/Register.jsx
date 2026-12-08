import { useState } from 'react'
import { BadgeCheck, Droplet, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useNavigate, Link } from 'react-router-dom'
import '../styles/Auth.css'

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    bloodGroup: ''
  })
  const [errors, setErrors] = useState({})
  const [registerError, setRegisterError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setRegisterError('')
  }

  function validate() {
    const newErrors = {}
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const phonePattern = /^[0-9]{10}$/

    if (!form.name.trim()) newErrors.name = 'Name is required'
    if (!form.email.trim()) newErrors.email = 'Email is required'
    else if (!emailPattern.test(form.email.trim())) newErrors.email = 'Enter a valid email address'
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required'
    else if (!phonePattern.test(form.phone.trim())) newErrors.phone = 'Enter a valid 10-digit phone number'
    if (!form.city.trim()) newErrors.city = 'City is required'
    if (!form.bloodGroup) newErrors.bloodGroup = 'Select your blood group'
    if (!form.password) newErrors.password = 'Password is required'
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters'

    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    setErrors(validationErrors)
    setRegisterError('')

    if (Object.keys(validationErrors).length > 0) return

    let users = []
    try {
      users = JSON.parse(window.localStorage.getItem('lifelink_users') || '[]')
    } catch {
      users = []
    }

    const email = form.email.trim().toLowerCase()
    const emailExists = users.some(
      (user) => user.email?.trim().toLowerCase() === email
    )

    if (emailExists) {
      setRegisterError('An account with this email already exists.')
      return
    }

    const newUser = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: form.phone.trim(),
      city: form.city.trim(),
      bloodGroup: form.bloodGroup,
      isBloodDonor: false,
      createdAt: new Date().toISOString()
    }

    users.push(newUser)
    window.localStorage.setItem('lifelink_users', JSON.stringify(users))
    navigate('/login')
  }

  return (
    <main className="auth-wrap">
      <div className="auth-blob auth-blob-1" aria-hidden="true" />
      <div className="auth-blob auth-blob-2" aria-hidden="true" />

      <div className="card auth-card auth-card-register">
        <div className="auth-brand-mark"><ShieldCheck size={19} /></div>
        <h1 className="auth-heading">Create your LifeLink account</h1>
        <p className="auth-subtext">
          Register once to request help, find resources and contribute to the LifeLink community.
        </p>

        {registerError && <div className="auth-alert" role="alert">{registerError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Your name" autoComplete="name" />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Jaipur" autoComplete="address-level2" />
              {errors.city && <span className="error-text">{errors.city}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Phone number</label>
              <input id="phone" name="phone" type="tel" inputMode="numeric" maxLength="10" value={form.phone} onChange={handleChange} placeholder="10-digit number" autoComplete="tel" />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="bloodGroup"><Droplet size={14} /> Blood group</label>
              <select id="bloodGroup" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                <option value="">Select blood group</option>
                {bloodGroups.map((group) => <option key={group}>{group}</option>)}
              </select>
              {errors.bloodGroup && <span className="error-text">{errors.bloodGroup}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} placeholder="At least 6 characters" autoComplete="new-password" />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((previous) => !previous)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="auth-form-note">
            Your blood group is part of your basic LifeLink profile. You can register separately as an available blood donor from Donate Blood.
          </div>

          <button type="submit" className="btn btn-primary auth-submit">
            <BadgeCheck size={17} /> Create account
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  )
}

export default Register
