import React from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function ChangePassword() {
	const [form, setForm] = React.useState({ currentPassword: '', newPassword: '' })
	const [msg, setMsg] = React.useState('')
	const [error, setError] = React.useState('')

	async function onSubmit(e) {
		e.preventDefault()
		setMsg('')
		setError('')
		try {
			const token = localStorage.getItem('token')
			const res = await fetch(`${API_URL}/auth/change-password`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify(form)
			})
			const data = await res.json()
			if (!res.ok) throw new Error(data.error || 'Failed to change password')
			setMsg('Password changed successfully')
			setForm({ currentPassword: '', newPassword: '' })
		} catch (e) {
			setError(e.message)
		}
	}

	return (
		<div style={{ maxWidth: 420, margin: '40px auto', padding: 16 }}>
			<h2>Change password</h2>
			<form onSubmit={onSubmit}>
				<input placeholder="Current password" type="password" value={form.currentPassword} onChange={e=>setForm({ ...form, currentPassword: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
				<input placeholder="New password" type="password" value={form.newPassword} onChange={e=>setForm({ ...form, newPassword: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
				<button type="submit">Update</button>
			</form>
			{msg && <p style={{ color: 'green' }}>{msg}</p>}
			{error && <p style={{ color: 'red' }}>{error}</p>}
		</div>
	)
}








