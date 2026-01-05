import React from 'react'
import { useParams } from 'react-router-dom'
import { API_URL, assetUrl } from '../lib/api.js'
import Cropper from 'react-easy-crop'

export default function Profile() {
	const { username } = useParams()
	const [user, setUser] = React.useState(null)
	const [error, setError] = React.useState('')
	const [me, setMe] = React.useState(null)
	const [edit, setEdit] = React.useState({ bio: '', skillsText: '', instagram: '', linkedin: '' })
	const [success, setSuccess] = React.useState('')
	const [showCrop, setShowCrop] = React.useState(false)
	const [cropFile, setCropFile] = React.useState(null)
	const [cropPreview, setCropPreview] = React.useState('')
	const [crop, setCrop] = React.useState({ x: 0, y: 0 })
	const [zoom, setZoom] = React.useState(1)
	const [croppedAreaPixels, setCroppedAreaPixels] = React.useState(null)
	const [clubs, setClubs] = React.useState([])
	const [clubsLoading, setClubsLoading] = React.useState(true)

	React.useEffect(() => {
		async function load() {
			setError('')
			try {
				const token = localStorage.getItem('token')
				const res = await fetch(API_URL + `/users/${username}`, {
					headers: { Authorization: `Bearer ${token}` }
				})
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || 'Failed to load profile')
				setUser(data.user)
				const meRes = await fetch(API_URL + '/auth/me', { headers: { Authorization: `Bearer ${token}` } })
				const meData = await meRes.json()
				if (meRes.ok) setMe(meData.user)
				setEdit({
					bio: data.user.bio || '',
					skillsText: (data.user.skills || []).join(', '),
					instagram: data.user.socials?.instagram || '',
					linkedin: data.user.socials?.linkedin || ''
				})
				
				// Load user's clubs
				setClubsLoading(true)
				try {
					const clubsRes = await fetch(API_URL + `/users/${username}/clubs`, {
						headers: { Authorization: `Bearer ${token}` }
					})
					const clubsData = await clubsRes.json()
					if (clubsRes.ok) {
						setClubs(clubsData.clubs)
					}
				} catch (e) {
					console.error('Failed to load clubs:', e)
				} finally {
					setClubsLoading(false)
				}
			} catch (e) {
				setError(e.message)
			}
		}
		load()
	}, [username])

	if (error) return <div style={{ padding: 16 }}><p style={{ color: 'red' }}>{error}</p></div>
	if (!user) return <div style={{ padding: 16 }}>Loading...</div>

	const isOwner = me && me.username === user.username

	async function saveChanges(e) {
		e.preventDefault()
		setError('')
		try {
			const token = localStorage.getItem('token')
			const payload = {
				bio: edit.bio,
				skills: edit.skillsText.split(',').map(s => s.trim()).filter(Boolean),
				socials: { instagram: edit.instagram, linkedin: edit.linkedin }
			}
			const res = await fetch(API_URL + '/users/me', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify(payload)
			})
			const data = await res.json()
			if (!res.ok) throw new Error(data.error || 'Failed to update profile')
			setUser(data.user)
			setSuccess('Profile updated successfully')
		} catch (e) {
			setError(e.message)
		}
	}

	async function onAvatarChange(e) {
		const file = e.target.files?.[0]
		if (!file) return
		setCropFile(file)
		setShowCrop(true)
		// Create preview
		const reader = new FileReader()
		reader.onload = (e) => setCropPreview(e.target.result)
		reader.readAsDataURL(file)
		// Reset crop settings
		setCrop({ x: 0, y: 0 })
		setZoom(1)
	}

	// Function to create cropped image blob
	async function createCroppedImage(imageSrc, pixelCrop) {
		const image = new Image()
		image.crossOrigin = 'anonymous'
		return new Promise((resolve) => {
			image.onload = () => {
				const canvas = document.createElement('canvas')
				const ctx = canvas.getContext('2d')
				
				canvas.width = 200
				canvas.height = 200
				
				ctx.drawImage(
					image,
					pixelCrop.x,
					pixelCrop.y,
					pixelCrop.width,
					pixelCrop.height,
					0,
					0,
					200,
					200
				)
				
				canvas.toBlob((blob) => {
					resolve(blob)
				}, 'image/jpeg', 0.9)
			}
			image.src = imageSrc
		})
	}

	async function uploadCroppedImage() {
		if (!cropFile || !croppedAreaPixels) return
		setError('')
		setSuccess('')
		try {
			// Create cropped image blob
			const croppedImageBlob = await createCroppedImage(cropPreview, croppedAreaPixels)
			
			const token = localStorage.getItem('token')
			const fd = new FormData()
			fd.append('avatar', croppedImageBlob, 'cropped-avatar.jpg')
			const res = await fetch(API_URL + '/users/me/avatar', {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
				body: fd
			})
			const data = await res.json()
			if (!res.ok) throw new Error(data.error || 'Upload failed')
			// Refresh the profile data from server to get updated avatar
			const profileRes = await fetch(API_URL + `/users/${username}`, {
				headers: { Authorization: `Bearer ${token}` }
			})
			const profileData = await profileRes.json()
			if (profileRes.ok) setUser(profileData.user)
			
			// Also refresh the current user data to update the profile menu
			const meRes = await fetch(API_URL + '/auth/me', { headers: { Authorization: `Bearer ${token}` } })
			const meData = await meRes.json()
			if (meRes.ok) setMe(meData.user)
			// Trigger avatar update event for profile menu
			window.dispatchEvent(new CustomEvent('avatarUpdated'))
			setSuccess('Profile updated successfully')
			setShowCrop(false)
			setCropFile(null)
			setCropPreview('')
		} catch (e) {
			setError(e.message)
		}
	}

	return (
		<div style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
				{user?.avatarUrl ? (
					<img src={assetUrl(user.avatarUrl)} alt="avatar" width={64} height={64} style={{ borderRadius: '50%', objectFit: 'cover' }} />
				) : (
					<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiNmMGYwZjAiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTEyIDEyQzE0LjIwOTEgMTIgMTYgMTAuMjA5MSAxNiA4QzE2IDUuNzkwODYgMTQuMjA5MSA0IDEyIDRDOS43OTA4NiA0IDggNS43OTA4NiA4IDhDOCAxMC4yMDkxIDkuNzkwODYgMTIgMTIgMTJaIiBmaWxsPSIjOTk5Ii8+CjxwYXRoIGQ9Ik0xMiAxNEM5LjMzIDE0IDcgMTYuMzMgNyAxOUgxN0MxNyAxNi4zMyAxNC42NyAxNCAxMiAxNFoiIGZpbGw9IiM5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo=" alt="avatar" width={64} height={64} style={{ borderRadius: '50%', objectFit: 'cover' }} />
				)}
				<div>
					<h2 style={{ margin: 0 }}>{user.name}</h2>
					<p style={{ margin: 0 }}>@{user.username}</p>
				</div>
			</div>
			<p>{user.email}</p>
			{isOwner && (
				<div style={{ marginTop: 8 }}>
					<label style={{ display: 'inline-block' }}>
						<input type="file" accept="image/*" onChange={onAvatarChange} style={{ display: 'none' }} />
						<span style={{ border: '1px solid #ddd', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', background: '#f7f7f7' }}>Upload new photo</span>
					</label>
				</div>
			)}
			<div style={{ marginTop: 16 }}>
				<h3>Clubs</h3>
				{clubsLoading ? (
					<p>Loading clubs...</p>
				) : clubs.length === 0 ? (
					<p style={{ color: '#666' }}>Not enrolled in any clubs yet</p>
				) : (
					<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
						{clubs.map(club => (
							<div key={club.id} style={{ 
								border: '1px solid #e0e0e0', 
								borderRadius: 8, 
								padding: 16, 
								background: '#fafafa',
								transition: 'all 0.2s ease'
							}}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
									<h4 style={{ margin: 0, fontSize: 16, fontWeight: '600' }}>{club.name}</h4>
									<span style={{ 
										background: '#007bff', 
										color: 'white', 
										padding: '2px 8px', 
										borderRadius: 12, 
										fontSize: 12, 
										fontWeight: '500' 
									}}>
										{club.designation}
									</span>
								</div>
								<p style={{ margin: '0 0 8px 0', fontSize: 14, color: '#666', lineHeight: 1.4 }}>
									{club.description || 'No description available'}
								</p>
								<div style={{ fontSize: 12, color: '#999' }}>
									Joined: {new Date(club.joinedAt).toLocaleDateString()}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
			<div style={{ marginTop: 16 }}>
				<h3>Bio</h3>
				{isOwner ? (
					<textarea value={edit.bio} onChange={e=>setEdit({ ...edit, bio: e.target.value })} rows={3} style={{ width: '100%', marginBottom: 8 }} />
				) : (
					<p>{user.bio || '—'}</p>
				)}
			</div>
			<div style={{ marginTop: 16 }}>
				<h3>Skills</h3>
				{isOwner ? (
					<input value={edit.skillsText} onChange={e=>setEdit({ ...edit, skillsText: e.target.value })} placeholder="Comma separated e.g. React, Node, UI/UX" style={{ width: '100%', marginBottom: 8 }} />
				) : (
					<p>{(user.skills && user.skills.length) ? user.skills.join(', ') : '—'}</p>
				)}
			</div>
			<div style={{ marginTop: 16 }}>
				<h3>Socials</h3>
				{isOwner ? (
					<div>
						<input value={edit.instagram} onChange={e=>setEdit({ ...edit, instagram: e.target.value })} placeholder="Instagram URL" style={{ width: '100%', marginBottom: 8 }} />
						<input value={edit.linkedin} onChange={e=>setEdit({ ...edit, linkedin: e.target.value })} placeholder="LinkedIn URL" style={{ width: '100%', marginBottom: 8 }} />
					</div>
				) : (
					<div style={{ display: 'flex', gap: 12 }}>
						{user.socials?.instagram && <a href={user.socials.instagram} target="_blank" rel="noreferrer" title="Instagram">🔗 IG</a>}
						{user.socials?.linkedin && <a href={user.socials.linkedin} target="_blank" rel="noreferrer" title="LinkedIn">🔗 IN</a>}
					</div>
				)}
			</div>
			{isOwner && (
				<div style={{ marginTop: 16 }}>
					<button onClick={saveChanges}>Save changes</button>
				</div>
			)}
			{success && <p style={{ color: 'green', marginTop: 8 }}>{success}</p>}
			
			{/* Crop Modal */}
			{showCrop && (
				<div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
					<div style={{ background: 'white', padding: 20, borderRadius: 8, maxWidth: 600, width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
						<h3>Crop your photo</h3>
						<p style={{ fontSize: '14px', color: '#666', marginBottom: 16 }}>
							Drag to reposition and use the slider to zoom. The cropped area will be your profile picture.
						</p>
						
						<div style={{ position: 'relative', height: 400, background: '#f0f0f0', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
							<Cropper
								image={cropPreview}
								crop={crop}
								zoom={zoom}
								aspect={1}
								onCropChange={setCrop}
								onCropComplete={(croppedArea, croppedAreaPixels) => {
									setCroppedAreaPixels(croppedAreaPixels)
								}}
								onZoomChange={setZoom}
								showGrid={true}
								style={{
									containerStyle: {
										width: '100%',
										height: '100%',
										position: 'relative'
									}
								}}
							/>
						</div>
						
						<div style={{ marginBottom: 16 }}>
							<label style={{ display: 'block', marginBottom: 8, fontSize: '14px', fontWeight: '500' }}>
								Zoom: {Math.round(zoom * 100)}%
							</label>
							<input
								type="range"
								min={1}
								max={3}
								step={0.1}
								value={zoom}
								onChange={(e) => setZoom(Number(e.target.value))}
								style={{ width: '100%' }}
							/>
						</div>
						
						<div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
							<button 
								onClick={() => {
									setShowCrop(false)
									setCropFile(null)
									setCropPreview('')
									setCrop({ x: 0, y: 0 })
									setZoom(1)
								}} 
								style={{ padding: '8px 16px', border: '1px solid #ddd', background: 'white', borderRadius: 4, cursor: 'pointer' }}
							>
								Cancel
							</button>
							<button 
								onClick={uploadCroppedImage}
								style={{ padding: '8px 16px', border: 'none', background: '#007bff', color: 'white', borderRadius: 4, cursor: 'pointer' }}
							>
								Use Photo
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}