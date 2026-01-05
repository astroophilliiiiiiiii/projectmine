import React from 'react'
import { useNavigate } from 'react-router-dom'
import { assetUrl, API_URL } from '../lib/api.js'

export default function ProfileMenu() {
	const navigate = useNavigate()
	const [open, setOpen] = React.useState(false)
	const [user, setUser] = React.useState(null)

	React.useEffect(() => {
		const token = localStorage.getItem('token')
		if (!token) return
		fetch(API_URL + '/auth/me', {
			headers: { Authorization: `Bearer ${token}` }
		})
			.then(r => r.json())
			.then(data => setUser(data.user))
			.catch(() => {})
	}, [])

	// Listen for avatar updates
	React.useEffect(() => {
		const handleAvatarUpdate = () => {
			const token = localStorage.getItem('token')
			if (!token) return
			fetch(API_URL + '/auth/me', {
				headers: { Authorization: `Bearer ${token}` }
			})
				.then(r => r.json())
				.then(data => setUser(data.user))
				.catch(() => {})
		}
		window.addEventListener('avatarUpdated', handleAvatarUpdate)
		return () => window.removeEventListener('avatarUpdated', handleAvatarUpdate)
	}, [])

	function logout() {
		localStorage.removeItem('token')
		navigate('/signup')
	}

	function goProfile() {
		if (!user) return
		navigate(`/profile/${user.username}`)
	}

	const initials = user?.name?.[0]?.toUpperCase?.() || 'U'

	return (
		<div style={{ position: 'relative' }}>
			<button onClick={() => setOpen(o => !o)} aria-label="Profile" title="Profile" style={{ width: 36, height: 36, borderRadius: '50%', border: '1px solid #ccc', background: '#f6f6f6', cursor: 'pointer', overflow: 'hidden', padding: 0 }}>
				{user?.avatarUrl ? (
					<img src={assetUrl(user.avatarUrl)} alt="avatar" width={36} height={36} style={{ objectFit: 'cover', display: 'block' }} />
				) : (
					<span style={{ display: 'inline-flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>{initials}</span>
				)}
			</button>
			{open && (
				<div style={{ position: 'absolute', top: 42, right: 0, border: '1px solid #ddd', background: 'white', borderRadius: 6, minWidth: 160, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 9999 }}>
					<button onClick={() => { goProfile(); setOpen(false); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer' }}>My Profile</button>
					<button onClick={() => { navigate('/change-password'); setOpen(false); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer' }}>Change password</button>
					<hr style={{ margin: 0 }} />
					<button onClick={() => { logout(); setOpen(false); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#b00020' }}>Logout</button>
				</div>
			)}
		</div>
	)
}


