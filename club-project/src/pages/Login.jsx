import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VerificationModal from '../components/VerificationModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function Login() {
    const navigate = useNavigate()
    const [form, setForm] = React.useState({ identifier: '', password: '' })
    const [error, setError] = React.useState('')
    const [showVerification, setShowVerification] = React.useState(false)
    const [unverifiedEmail, setUnverifiedEmail] = React.useState('')
    
    async function onSubmit(e) {
        e.preventDefault()
        setError('')
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            })
            const data = await res.json()
            if (!res.ok) {
                // Check if email needs verification
                if (data.requiresVerification && data.email) {
                    setUnverifiedEmail(data.email)
                    setShowVerification(true)
                    setError('Please verify your email first')
                    return
                }
                throw new Error(data.error || 'Login failed')
            }
            localStorage.setItem('token', data.token)
            navigate('/')
        } catch (err) {
            setError(err.message)
        }
    }

    const handleVerifySuccess = (data) => {
        setShowVerification(false)
        if (data.token) {
            localStorage.setItem('token', data.token)
        }
        navigate('/')
    }
    return (
        <div style={{ maxWidth: 420, margin: '40px auto', padding: 16 }}>
            <h2>Log in</h2>
            <form onSubmit={onSubmit}>
                <input placeholder="Email or Username" value={form.identifier} onChange={e=>setForm({ ...form, identifier: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({ ...form, password: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
                <button type="submit">Login</button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <p style={{ marginTop: 12 }}>No account? <Link to="/signup">Sign up</Link></p>
            
            {showVerification && (
                <VerificationModal
                    email={unverifiedEmail}
                    onVerify={handleVerifySuccess}
                    onClose={() => setShowVerification(false)}
                />
            )}
        </div>
    )
}
