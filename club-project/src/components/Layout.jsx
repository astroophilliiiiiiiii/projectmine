import React from 'react'
import { Link } from 'react-router-dom'
import ProfileMenu from './ProfileMenu.jsx'
import SearchSidebar from './SearchSidebar.jsx'

export default function Layout({ children }) {
	const [searchOpen, setSearchOpen] = React.useState(false)
	return (
		<div>
			<header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
					<Link to="/" style={{ textDecoration: 'none', color: 'inherit', fontWeight: 700 }}>ClubVerse</Link>
					<button onClick={() => setSearchOpen(true)} style={{ border: '1px solid #ddd', background: '#f7f7f7', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}>Search Students</button>
				</div>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
					<ProfileMenu />
				</div>
			</header>
			<main>{children}</main>
			<SearchSidebar open={searchOpen} onClose={() => setSearchOpen(false)} />
		</div>
	)
}


