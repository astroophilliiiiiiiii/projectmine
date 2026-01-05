import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VerificationModal from '../components/VerificationModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function Signup() {
    const navigate = useNavigate()
    const [form, setForm] = React.useState({ name: '', username: '', email: '', password: '' })
    const [error, setError] = React.useState('')
    const [showVerification, setShowVerification] = React.useState(false)
    const [signupEmail, setSignupEmail] = React.useState('')

    async function onSubmit(e) {
        e.preventDefault()
        setError('')
        
        // Validate email domain
        const emailLower = form.email.toLowerCase().trim()
        if (!emailLower.endsWith('@iiitu.ac.in')) {
            setError('Only @iiitu.ac.in email addresses are allowed')
            return
        }
        
        // Show verification modal IMMEDIATELY (before server response)
        setSignupEmail(form.email)
        setShowVerification(true)
        
        try {
            const res = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            })
            const data = await res.json()
            if (!res.ok) {
                // If signup failed, close modal and show error
                setShowVerification(false)
                if (data.error && data.error.includes('verification email')) {
                    setError(`${data.error}. Please check your email address and try again.`)
                } else {
                    setError(data.error || 'Signup failed')
                }
                return
            }
            
            // Modal is already open, email is being sent in background
            // User can enter OTP as soon as they receive it
        } catch (err) {
            setShowVerification(false)
            setError(err.message)
        }
    }

    const handleVerifySuccess = (data) => {
        setShowVerification(false)
        navigate('/')
    }

    const handleCloseVerification = () => {
        setShowVerification(false)
        // User can change email and try again
    }
    return (
        <div style={{ maxWidth: 420, margin: '40px auto', padding: 16 }}>
            <h2>Sign up</h2>
            <form onSubmit={onSubmit}>
                <input placeholder="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <input placeholder="Username" value={form.username} onChange={e=>setForm({ ...form, username: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <input placeholder="Email (@iiitu.ac.in only)" type="email" value={form.email} onChange={e=>setForm({ ...form, email: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({ ...form, password: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <button type="submit">Create account</button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <p style={{ marginTop: 12 }}>Already have an account? <Link to="/login">Log in</Link></p>
            
            {showVerification && (
                <VerificationModal
                    email={signupEmail}
                    onVerify={handleVerifySuccess}
                    onClose={handleCloseVerification}
                />
            )}
        </div>
    )
}