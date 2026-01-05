import React from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export default function AdminDashboard() {
	const navigate = useNavigate()
	const [clubs, setClubs] = React.useState([])
	const [error, setError] = React.useState('')

	React.useEffect(() => {
		async function load() {
			setError('')
			try {
				const token = localStorage.getItem('adminToken')
				if (!token) { setError('Not logged in. Go to /admin/login.'); return }
				const res = await fetch(`${API_URL}/admin/clubs`, { headers: { Authorization: `Bearer ${token}` } })
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || 'Failed to load clubs')
				setClubs(data.clubs)
			} catch (e) { setError(e.message) }
		}
		load()
	}, [])

	function logout() {
		localStorage.removeItem('adminToken')
		navigate('/admin/login')
	}

	return (
		<div style={{ maxWidth: 800, margin: '20px auto', padding: 16 }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
				<h2>Admin Dashboard</h2>
				<button onClick={logout}>Logout</button>
			</div>
			{error && <p style={{ color: 'red' }}>{error}</p>}
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
				{clubs.map(c => (
					<div key={c._id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
						<div style={{ fontWeight: 700 }}>{c.name}</div>
						<div style={{ color: '#666', fontSize: 12 }}>{c.slug} · {c.category}</div>
						<div style={{ marginTop: 8 }}>
							<button 
								onClick={() => navigate(`/admin/clubs/${c._id}`)}
								style={{ 
									background: '#007bff', 
									color: 'white', 
									border: 'none', 
									padding: '6px 12px', 
									borderRadius: 4, 
									cursor: 'pointer',
									fontSize: 12
								}}
							>
								Manage Club →
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}


