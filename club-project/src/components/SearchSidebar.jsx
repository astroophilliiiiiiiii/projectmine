import React from 'react'
import { useNavigate } from 'react-router-dom'
import { assetUrl } from '../lib/api.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function SearchSidebar({ open, onClose }) {
	const navigate = useNavigate()
	const [q, setQ] = React.useState('')
	const [results, setResults] = React.useState([])

	React.useEffect(() => {
		let active = true
		const token = localStorage.getItem('token')
		async function run() {
			if (!q.trim()) { setResults([]); return }
			const res = await fetch(`${API_URL}/users/search?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } })
			const data = await res.json()
			if (active) {
				console.log('Search results:', data.users) // Debug log
				setResults(res.ok ? data.users : [])
			}
		}
		const id = setTimeout(run, 250)
		return () => { active = false; clearTimeout(id) }
	}, [q])

	function goProfile(username) {
		navigate(`/profile/${username}`)
		onClose?.()
	}

	return (
		<>
			{open && <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.2)' }} />}
			<div style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 320, background: '#fff', borderRight: '1px solid #eee', transform: `translateX(${open ? '0' : '-100%'})`, transition: 'transform 200ms ease-out', zIndex: 20, padding: 12 }}>
				<h3 style={{ marginTop: 8 }}>Search Students</h3>
				<input placeholder="Type a username..." value={q} onChange={e=>setQ(e.target.value)} style={{ width: '100%', marginTop: 8, marginBottom: 12 }} />
				<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
					{results.map(u => (
						<button key={u.id} onClick={() => goProfile(u.username)} style={{ textAlign: 'left', background: 'transparent', border: '1px solid #eee', padding: '12px', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
							<div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
								{u.avatarUrl && u.avatarUrl.trim() && u.avatarUrl !== 'null' && u.avatarUrl !== 'undefined' && u.avatarUrl !== '' ? (
									<img 
										src={assetUrl(u.avatarUrl)} 
										alt={u.name} 
										width={40} 
										height={40} 
										style={{ objectFit: 'cover', display: 'block', width: '100%', height: '100%' }}
										onError={(e) => {
											e.target.style.display = 'none'
											e.target.nextSibling.style.display = 'flex'
										}}
									/>
								) : null}
								<div 
									style={{ 
										width: '100%', 
										height: '100%', 
										background: '#f0f0f0', 
										display: u.avatarUrl && u.avatarUrl.trim() && u.avatarUrl !== 'null' && u.avatarUrl !== 'undefined' && u.avatarUrl !== '' ? 'none' : 'flex', 
										alignItems: 'center', 
										justifyContent: 'center', 
										color: '#999', 
										fontSize: '16px', 
										fontWeight: 'bold' 
									}}
								>
									{u.name?.[0]?.toUpperCase() || 'U'}
								</div>
							</div>
							<div style={{ flex: 1, minWidth: 0 }}>
								<div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: 2 }}>{u.name}</div>
								<div style={{ color: '#666', fontSize: '12px' }}>@{u.username}</div>
							</div>
						</button>
					))}
					{q && results.length === 0 && <div style={{ color: '#666', padding: '12px', textAlign: 'center' }}>No results found</div>}
				</div>
			</div>
		</>
	)
}








