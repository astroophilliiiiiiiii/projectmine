import React from 'react'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../lib/api'

export default function Home() {
	const navigate = useNavigate()

	const clubCards = [
		{ slug: 'sargam', name: 'SARGAM', tag: 'Music & Dance', gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ffa726 100%)', initial: 'S' },
		{ slug: 'aavesh', name: 'AAVESH', tag: 'Electronics', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', initial: 'A' },
		{ slug: 'picxcel', name: 'PICXCEL', tag: 'Photography', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', initial: 'P' },
		{ slug: 'zenith', name: 'ZENITH', tag: 'Sports', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', initial: 'Z' },
		{ slug: 'eic', name: 'EIC', tag: 'Entrepreneurship', gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', initial: 'E' },
		{ slug: 'epmoc', name: 'EPMOC', tag: 'Event Management', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', initial: 'E' },
		{ slug: 'force', name: 'FORCE', tag: 'Coding', gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', initial: 'F' }
	]

    const [memberCounts, setMemberCounts] = React.useState({})

    React.useEffect(() => {
        async function loadCounts() {
            try {
                const token = localStorage.getItem('token')
                if (!token) return
                const fetches = clubCards.map(async (c) => {
                    const res = await fetch(`${API_URL}/clubs/${c.slug}/members`, { headers: { Authorization: `Bearer ${token}` } })
                    const data = await res.json()
                    if (res.ok && Array.isArray(data.members)) {
                        return [c.slug, data.members.length]
                    }
                    return [c.slug, 0]
                })
                const entries = await Promise.all(fetches)
                const counts = Object.fromEntries(entries)
                setMemberCounts(counts)
            } catch (e) {
                // ignore for home display
            }
        }
        loadCounts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

	return (
		<div style={{ padding: 16 }}>
			<h2>College Clubs</h2>
			<p style={{ color: '#666', marginBottom: 24 }}>Discover and join clubs that match your interests</p>
			
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
				{clubCards.map(card => (
					<div
						key={card.slug}
						onClick={() => navigate(`/${card.slug}`)}
						style={{
							border: '1px solid #eee',
							borderRadius: 12,
							padding: 20,
							cursor: 'pointer',
							background: 'white',
							boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
							transition: 'transform 0.2s, box-shadow 0.2s'
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.transform = 'translateY(-2px)'
							e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.transform = 'translateY(0)'
							e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
						}}
					>
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
							<div style={{ width: 48, height: 48, borderRadius: '50%', background: card.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '18px' }}>
								{card.initial}
							</div>
							<div>
								<h3 style={{ margin: 0, fontSize: '18px' }}>{card.name}</h3>
								<p style={{ margin: 0, color: '#666', fontSize: '14px' }}>{card.tag}</p>
							</div>
						</div>
						<p style={{ color: '#555', marginBottom: 12, lineHeight: 1.5 }}>Click to explore {card.name}.</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#007bff', fontSize: '14px', fontWeight: '500' }}>Members · {memberCounts[card.slug] ?? '—'}</span>
							<span style={{ color: '#666', fontSize: '12px' }}>Click to explore →</span>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}


