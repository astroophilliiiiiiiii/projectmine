import React from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function AdminLogin() {
	const [form, setForm] = React.useState({ username: '', password: '' })
	const [error, setError] = React.useState('')
	const [msg, setMsg] = React.useState('')

	async function onSubmit(e) {
		e.preventDefault()
		setError('')
		setMsg('')
		try {
			const res = await fetch(`${API_URL}/admin/login`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(form)
			})
			const data = await res.json()
			if (!res.ok) throw new Error(data.error || 'Login failed')
			localStorage.setItem('adminToken', data.token)
			window.location.href = '/admin'
		} catch (e) {
			setError(e.message)
		}
	}

	return (
		<div style={{ maxWidth: 420, margin: '40px auto', padding: 16 }}>
			<h2>Admin Login</h2>
			<form onSubmit={onSubmit}>
				<input placeholder="Username" value={form.username} onChange={e=>setForm({ ...form, username: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
				<input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({ ...form, password: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
				<button type="submit">Login</button>
			</form>
			{error && <p style={{ color: 'red' }}>{error}</p>}
			{msg && <p style={{ color: 'green' }}>{msg}</p>}
			<p style={{ marginTop: 12, color: '#666' }}>After login, open /admin.</p>
		</div>
	)
}


