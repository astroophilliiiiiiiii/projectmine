import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL } from '../lib/api';

export default function AdminClub() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [club, setClub] = useState(null);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddMember, setShowAddMember] = useState(false);
    const [newMember, setNewMember] = useState({ identifier: '', designation: 'Member' });
    const [editingMember, setEditingMember] = useState(null);
    const [searchResults, setSearchResults] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showCreateEvent, setShowCreateEvent] = useState(false);
    const [events, setEvents] = useState([]);
    // Load activeTab from localStorage or default to 'members'
    const [activeTab, setActiveTab] = useState(() => {
        const savedTab = localStorage.getItem(`adminClubTab_${id}`);
        return savedTab || 'members';
    });
    const [editingEvent, setEditingEvent] = useState(null);
    const [showEditEvent, setShowEditEvent] = useState(false);
    const [eventRegistrations, setEventRegistrations] = useState({}); // eventId -> registrations array
    const [loadingRegistrations, setLoadingRegistrations] = useState({}); // eventId -> loading state
    const [galleryImages, setGalleryImages] = useState([]);
    const [showGalleryUpload, setShowGalleryUpload] = useState(false);
    const [alumni, setAlumni] = useState([]);
    const [showAlumniUpload, setShowAlumniUpload] = useState(false);
    const [hiringStatus, setHiringStatus] = useState(null);
    const [showHiringModal, setShowHiringModal] = useState(false);
    const [applications, setApplications] = useState([]);
    const [showDesignationModal, setShowDesignationModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState(null);

    // Save activeTab to localStorage whenever it changes
    useEffect(() => {
        if (id && activeTab) {
            localStorage.setItem(`adminClubTab_${id}`, activeTab);
        }
    }, [activeTab, id]);

    // Update activeTab when club id changes (switching between clubs)
    useEffect(() => {
        const savedTab = localStorage.getItem(`adminClubTab_${id}`);
        if (savedTab) {
            setActiveTab(savedTab);
        } else {
            setActiveTab('members');
        }
    }, [id]);

    useEffect(() => {
        loadClubAndMembers();
    }, [id]);

    const loadClubAndMembers = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('adminToken');
            const [clubRes, membersRes] = await Promise.all([
                fetch(`${API_URL}/admin/clubs`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_URL}/admin/clubs/${id}/members`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            if (!clubRes.ok || !membersRes.ok) {
                throw new Error('Failed to load data');
            }

            const clubData = await clubRes.json();
            const membersData = await membersRes.json();
            
            const currentClub = clubData.clubs.find(c => c._id === id);
            if (!currentClub) {
                throw new Error('Club not found');
            }

            setClub(currentClub);
            setMembers(membersData.members);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const searchUsers = async (query) => {
        console.log('Searching for:', query);
        if (query.length < 2) {
            setSearchResults([]);
            setShowDropdown(false);
            return;
        }

        setSearchLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            console.log('Token:', token ? 'exists' : 'missing');
            console.log('API URL:', `${API_URL}/admin/users/search?q=${encodeURIComponent(query)}`);
            
            const res = await fetch(`${API_URL}/admin/users/search?q=${encodeURIComponent(query)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('Response status:', res.status);
            if (res.ok) {
                const data = await res.json();
                console.log('Search results:', data);
                setSearchResults(data.users);
                setShowDropdown(true);
            } else {
                const errorData = await res.json();
                console.error('Search API error:', errorData);
            }
        } catch (e) {
            console.error('Search error:', e);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleUserSelect = (user) => {
        setNewMember({ ...newMember, identifier: user.username });
        setShowDropdown(false);
        setSearchResults([]);
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/members`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newMember)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to add member');
            }

            setNewMember({ identifier: '', designation: 'Member' });
            setShowAddMember(false);
            setSearchResults([]);
            setShowDropdown(false);
            loadClubAndMembers(); // Reload members
        } catch (e) {
            setError(e.message);
        }
    };

    const handleUpdateMember = async (memberId, updates) => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/memberships/${memberId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(updates)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update member');
            }

            setEditingMember(null);
            loadClubAndMembers(); // Reload members
        } catch (e) {
            setError(e.message);
        }
    };

    const handleRemoveMember = async (memberId) => {
        if (!confirm('Are you sure you want to remove this member?')) return;
        
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/memberships/${memberId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to remove member');
            }

            loadClubAndMembers(); // Reload members
        } catch (e) {
            setError(e.message);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    };

    const loadEvents = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/events/club/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setEvents(data.events || []);
            }
        } catch (e) {
            console.error('Error loading events:', e);
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!confirm('Are you sure you want to delete this event?')) return;
        
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/events/${eventId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to delete event');
            }

            loadEvents();
        } catch (e) {
            alert(e.message);
        }
    };

    const handleUpdateRegistrationDeadline = async (eventId, newDeadline) => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/events/${eventId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    registrationDeadline: newDeadline
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update registration deadline');
            }

            loadEvents();
            alert('Registration deadline updated successfully!');
        } catch (e) {
            alert(e.message);
        }
    };

    const endRegistrationNow = (event) => {
        if (!confirm('Close registration immediately for this event?')) return;
        const now = new Date().toISOString().slice(0, 16);
        handleUpdateRegistrationDeadline(event._id, now);
    };

    const extendRegistration = (event) => {
        const days = prompt('Extend registration by how many days?', '7');
        if (!days || isNaN(days)) return;
        
        const newDate = new Date(event.registrationDeadline);
        newDate.setDate(newDate.getDate() + parseInt(days));
        const newDeadline = newDate.toISOString().slice(0, 16);
        handleUpdateRegistrationDeadline(event._id, newDeadline);
    };

    const loadEventRegistrations = async (eventId) => {
        setLoadingRegistrations(prev => ({ ...prev, [eventId]: true }));
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/events/${eventId}/registrations`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setEventRegistrations(prev => ({ ...prev, [eventId]: data.registrations || [] }));
            }
        } catch (e) {
            console.error('Error loading registrations:', e);
        } finally {
            setLoadingRegistrations(prev => ({ ...prev, [eventId]: false }));
        }
    };

    useEffect(() => {
        if (activeTab === 'events') {
            loadEvents();
        } else if (activeTab === 'gallery') {
            loadGalleryImages();
        } else if (activeTab === 'alumni') {
            loadAlumni();
        } else if (activeTab === 'hiring') {
            loadHiringStatus();
            loadApplications();
        }
    }, [activeTab, id]);

    const loadHiringStatus = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/hiring`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setHiringStatus(data.hiringStatus);
            }
        } catch (e) {
            console.error('Error loading hiring status:', e);
        }
    };

    const handleUpdateHiring = async (formData) => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/hiring`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update hiring status');
            }

            loadHiringStatus();
        } catch (e) {
            alert(e.message);
        }
    };

    const loadApplications = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/applications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setApplications(data.applications || []);
            }
        } catch (e) {
            console.error('Error loading applications:', e);
        }
    };

    const handleUpdateApplicationStatus = async (applicationId, status, designation = 'Member', rejectionMessage = '') => {
        try {
            const token = localStorage.getItem('adminToken');
            const body = { status };
            if (status === 'approved') {
                body.designation = designation;
            } else if (status === 'rejected') {
                body.rejectionMessage = rejectionMessage;
            }

            const res = await fetch(`${API_URL}/admin/applications/${applicationId}`, {
                method: 'PATCH',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to update application');
            }

            loadApplications();
            loadClubAndMembers(); // Reload members to show newly added member
            setShowDesignationModal(false);
            setShowRejectModal(false);
            setSelectedApplication(null);
            alert(`Application ${status} successfully!`);
        } catch (e) {
            alert(e.message);
        }
    };

    const handleApproveClick = (application) => {
        setSelectedApplication(application);
        setShowDesignationModal(true);
    };

    const handleRejectClick = (application) => {
        setSelectedApplication(application);
        setShowRejectModal(true);
    };

    const handleConfirmReject = async (rejectionMessage) => {
        await handleUpdateApplicationStatus(selectedApplication._id, 'rejected', null, rejectionMessage);
    };

    const loadGalleryImages = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/gallery`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setGalleryImages(data.images || []);
            }
        } catch (e) {
            console.error('Error loading gallery images:', e);
        }
    };

    const handleDeleteGalleryImage = async (imageId) => {
        if (!confirm('Are you sure you want to delete this photo?')) return;
        
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/gallery/${imageId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to delete photo');
            }

            loadGalleryImages();
        } catch (e) {
            alert(e.message);
        }
    };

    const loadAlumni = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/alumni`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
                const data = await res.json();
                setAlumni(data.alumni || []);
            }
        } catch (e) {
            console.error('Error loading alumni:', e);
        }
    };

    const handleDeleteAlumni = async (alumniId) => {
        if (!confirm('Are you sure you want to delete this alumnus?')) return;
        
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch(`${API_URL}/admin/clubs/${id}/alumni/${alumniId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to delete alumnus');
            }

            loadAlumni();
        } catch (e) {
            alert(e.message);
        }
    };

    // Helper function to determine event status
    const getEventStatus = (event) => {
        const now = new Date();
        const startAt = new Date(event.startAt);
        const endAt = event.endAt ? new Date(event.endAt) : null;
        const registrationDeadline = new Date(event.registrationDeadline);

        if (now < startAt) {
            return { status: 'Upcoming', color: '#ffc107', dot: '●' };
        } else if (endAt && now > endAt) {
            return { status: 'Event Ended', color: '#dc3545', dot: '●' };
        } else if (!endAt && now >= startAt) {
            return { status: 'Live', color: '#28a745', dot: '●' };
        } else if (endAt && now >= startAt && now <= endAt) {
            return { status: 'Live', color: '#28a745', dot: '●' };
        } else {
            return { status: 'Unknown', color: '#6c757d', dot: '●' };
        }
    };

    if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
    if (error) return <div style={{ padding: 20, color: 'red' }}>Error: {error}</div>;
    if (!club) return <div style={{ padding: 20 }}>Club not found</div>;

    return (
        <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
            {/* Header */}
            <header style={{ 
                background: 'white', 
                padding: '16px 24px', 
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <button 
                        onClick={() => navigate('/admin')}
                        style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: '#666', 
                            cursor: 'pointer',
                            marginRight: 16
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                    <button 
                        onClick={() => setShowCreateEvent(true)}
                        style={{ 
                            padding: '8px 16px', 
                            background: '#28a745', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: 4, 
                            cursor: 'pointer',
                            marginRight: 16
                        }}
                    >
                        Create Event
                    </button>
                    <h1 style={{ margin: 0, display: 'inline' }}>{club.name} - Management</h1>
                </div>
                {/* Tab Navigation */}
                <div style={{ display: 'flex', gap: 8, marginLeft: 20 }}>
                    <button
                        onClick={() => setActiveTab('members')}
                        style={{
                            padding: '8px 16px',
                            background: activeTab === 'members' ? '#007bff' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                        }}
                    >
                        Members
                    </button>
                    <button
                        onClick={() => setActiveTab('events')}
                        style={{
                            padding: '8px 16px',
                            background: activeTab === 'events' ? '#007bff' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                        }}
                    >
                        Events
                    </button>
                    <button
                        onClick={() => setActiveTab('gallery')}
                        style={{
                            padding: '8px 16px',
                            background: activeTab === 'gallery' ? '#007bff' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                        }}
                    >
                        Gallery
                    </button>
                    <button
                        onClick={() => setActiveTab('alumni')}
                        style={{
                            padding: '8px 16px',
                            background: activeTab === 'alumni' ? '#007bff' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                        }}
                    >
                        Alumni
                    </button>
                    <button
                        onClick={() => setActiveTab('hiring')}
                        style={{
                            padding: '8px 16px',
                            background: activeTab === 'hiring' ? '#007bff' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                        }}
                    >
                        Hiring
                    </button>
                </div>
                <button 
                    onClick={handleLogout}
                    style={{ 
                        padding: '8px 16px', 
                        background: '#dc3545', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: 4, 
                        cursor: 'pointer' 
                    }}
                >
                    Logout
                </button>
            </header>

            <div style={{ padding: 24 }}>
                {/* Members Tab */}
                {activeTab === 'members' && (
                    <>
                    {/* Add Member Section */}
                    <div style={{ 
                    background: 'white', 
                    padding: 20, 
                    borderRadius: 8, 
                    marginBottom: 24,
                    border: '1px solid #eee'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 style={{ margin: 0 }}>Add New Member</h2>
                        <button 
                            onClick={() => setShowAddMember(!showAddMember)}
                            style={{ 
                                padding: '8px 16px', 
                                background: '#007bff', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: 4, 
                                cursor: 'pointer' 
                            }}
                        >
                            {showAddMember ? 'Cancel' : 'Add Member'}
                        </button>
                    </div>

                    {showAddMember && (
                        <form onSubmit={handleAddMember} style={{ display: 'flex', gap: 12, alignItems: 'end' }}>
                            <div style={{ flex: 1, position: 'relative' }}>
                                <label style={{ display: 'block', marginBottom: 4, fontSize: 14, fontWeight: '500' }}>
                                    Username or Email
                                </label>
                                <input
                                    type="text"
                                    value={newMember.identifier}
                                    onChange={(e) => {
                                        setNewMember({ ...newMember, identifier: e.target.value });
                                        searchUsers(e.target.value);
                                    }}
                                    onFocus={() => {
                                        if (searchResults.length > 0) setShowDropdown(true);
                                    }}
                                    onBlur={() => {
                                        setTimeout(() => setShowDropdown(false), 200);
                                    }}
                                    placeholder="Type to search users..."
                                    required
                                    style={{ 
                                        width: '100%', 
                                        padding: '8px 12px', 
                                        border: '1px solid #ddd', 
                                        borderRadius: 4,
                                        fontSize: 14
                                    }}
                                />
                                
                                {/* Autocomplete Dropdown */}
                                {console.log('Dropdown state:', { showDropdown, searchResults: searchResults.length, searchLoading })}
                                {showDropdown && (searchResults.length > 0 || searchLoading) && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: 0,
                                        right: 0,
                                        background: 'white',
                                        border: '1px solid #ddd',
                                        borderTop: 'none',
                                        borderRadius: '0 0 4px 4px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                        zIndex: 1000,
                                        maxHeight: '200px',
                                        overflowY: 'auto'
                                    }}>
                                        {searchLoading ? (
                                            <div style={{ padding: '12px', textAlign: 'center', color: '#666' }}>
                                                Searching...
                                            </div>
                                        ) : (
                                            searchResults.map((user) => (
                                                <div
                                                    key={user._id}
                                                    onClick={() => handleUserSelect(user)}
                                                    style={{
                                                        padding: '12px',
                                                        cursor: 'pointer',
                                                        borderBottom: '1px solid #f0f0f0',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 12
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.background = '#f8f9fa';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.background = 'white';
                                                    }}
                                                >
                                                    <div style={{
                                                        width: 32,
                                                        height: 32,
                                                        borderRadius: '50%',
                                                        overflow: 'hidden',
                                                        flexShrink: 0,
                                                        background: '#f0f0f0'
                                                    }}>
                                                        {user.avatarUrl ? (
                                                            <img 
                                                                src={user.avatarUrl.startsWith('http') ? user.avatarUrl : `${API_URL.replace('/api', '')}${user.avatarUrl}`} 
                                                                alt={user.name} 
                                                                width={32} 
                                                                height={32} 
                                                                style={{ objectFit: 'cover', display: 'block', width: '100%', height: '100%' }} 
                                                            />
                                                        ) : (
                                                            <div style={{ 
                                                                width: '100%', 
                                                                height: '100%', 
                                                                display: 'flex', 
                                                                alignItems: 'center', 
                                                                justifyContent: 'center', 
                                                                color: '#999', 
                                                                fontWeight: 'bold',
                                                                fontSize: 12
                                                            }}>
                                                                {user.name?.[0]?.toUpperCase() || 'U'}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                                                        <div style={{ color: '#666', fontSize: 12 }}>@{user.username}</div>
                                                        <div style={{ color: '#999', fontSize: 11 }}>{user.email}</div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 4, fontSize: 14, fontWeight: '500' }}>
                                    Designation
                                </label>
                                <select
                                    value={newMember.designation}
                                    onChange={(e) => setNewMember({ ...newMember, designation: e.target.value })}
                                    style={{ 
                                        padding: '8px 12px', 
                                        border: '1px solid #ddd', 
                                        borderRadius: 4,
                                        fontSize: 14
                                    }}
                                >
                                    <option value="President">President</option>
                                    <option value="Vice-President">Vice-President</option>
                                    <option value="Treasurer">Treasurer</option>
                                    <option value="Secretary">Secretary</option>
                                    <option value="Head">Head</option>
                                    <option value="Executive">Executive</option>
                                    <option value="Member">Member</option>
                                </select>
                            </div>
                            <button 
                                type="submit"
                                style={{ 
                                    padding: '8px 16px', 
                                    background: '#28a745', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: 4, 
                                    cursor: 'pointer' 
                                }}
                            >
                                Add
                            </button>
                        </form>
                    )}
                </div>

                {/* Members List */}
                <div style={{ 
                    background: 'white', 
                    padding: 20, 
                    borderRadius: 8,
                    border: '1px solid #eee'
                }}>
                    <h2 style={{ margin: '0 0 20px 0' }}>Members ({members.length})</h2>
                    
                    {members.length === 0 ? (
                        <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                            No members in this club yet.
                        </p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #eee' }}>
                                        <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Name</th>
                                        <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Username</th>
                                        <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Designation</th>
                                        <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Joined</th>
                                        <th style={{ textAlign: 'center', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.map((member) => (
                                        <tr key={member._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                            <td style={{ padding: '12px 8px', fontSize: 14 }}>
                                                {member.user.name}
                                            </td>
                                            <td style={{ padding: '12px 8px', fontSize: 14, color: '#666' }}>
                                                @{member.user.username}
                                            </td>
                                            <td style={{ padding: '12px 8px', fontSize: 14 }}>
                                                {editingMember === member._id ? (
                                                    <select
                                                        value={member.designation}
                                                        onChange={(e) => handleUpdateMember(member._id, { designation: e.target.value })}
                                                        style={{ 
                                                            padding: '4px 8px', 
                                                            border: '1px solid #ddd', 
                                                            borderRadius: 4,
                                                            fontSize: 14
                                                        }}
                                                    >
                                                        <option value="President">President</option>
                                                        <option value="Vice-President">Vice-President</option>
                                                        <option value="Treasurer">Treasurer</option>
                                                        <option value="Secretary">Secretary</option>
                                                        <option value="Head">Head</option>
                                                        <option value="Executive">Executive</option>
                                                        <option value="Member">Member</option>
                                                    </select>
                                                ) : (
                                                    <span style={{ 
                                                        padding: '4px 8px', 
                                                        background: '#f8f9fa', 
                                                        borderRadius: 4,
                                                        fontSize: 12
                                                    }}>
                                                        {member.designation}
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px 8px', fontSize: 14, color: '#666' }}>
                                                {new Date(member.joinedAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                                    {editingMember === member._id ? (
                                                        <button
                                                            onClick={() => setEditingMember(null)}
                                                            style={{ 
                                                                padding: '4px 8px', 
                                                                background: '#6c757d', 
                                                                color: 'white', 
                                                                border: 'none', 
                                                                borderRadius: 4, 
                                                                cursor: 'pointer',
                                                                fontSize: 12
                                                            }}
                                                        >
                                                            Cancel
                                                        </button>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => setEditingMember(member._id)}
                                                                style={{ 
                                                                    padding: '4px 8px', 
                                                                    background: '#007bff', 
                                                                    color: 'white', 
                                                                    border: 'none', 
                                                                    borderRadius: 4, 
                                                                    cursor: 'pointer',
                                                                    fontSize: 12
                                                                }}
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleRemoveMember(member._id)}
                                                                style={{ 
                                                                    padding: '4px 8px', 
                                                                    background: '#dc3545', 
                                                                    color: 'white', 
                                                                    border: 'none', 
                                                                    borderRadius: 4, 
                                                                    cursor: 'pointer',
                                                                    fontSize: 12
                                                                }}
                                                            >
                                                                Remove
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
                </>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                    <div style={{ 
                        background: 'white', 
                        padding: 20, 
                        borderRadius: 8,
                        border: '1px solid #eee'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0 }}>Events ({events.length})</h2>
                        </div>
                        
                        {events.length === 0 ? (
                            <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                                No events created yet. Click "Create Event" to get started.
                            </p>
                        ) : (
                            <div style={{ display: 'grid', gap: 16 }}>
                                {events.map((event) => (
                                    <div 
                                        key={event._id} 
                                        style={{ 
                                            border: '1px solid #e0e0e0', 
                                            borderRadius: 8, 
                                            padding: 16,
                                            background: '#fafafa'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                                    <h3 style={{ margin: 0, fontSize: 18 }}>{event.title}</h3>
                                                    {(() => {
                                                        const status = getEventStatus(event);
                                                        return (
                                                            <span style={{ 
                                                                display: 'flex', 
                                                                alignItems: 'center', 
                                                                gap: 6,
                                                                padding: '4px 12px',
                                                                borderRadius: 12,
                                                                fontSize: 12,
                                                                fontWeight: 'bold',
                                                                background: `${status.color}20`,
                                                                color: status.color
                                                            }}>
                                                                <span style={{ fontSize: 16, color: status.color }}>{status.dot}</span>
                                                                {status.status}
                                                            </span>
                                                        );
                                                    })()}
                                                </div>
                                                {event.description && (
                                                    <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: 14 }}>
                                                        {event.description.substring(0, 150)}{event.description.length > 150 ? '...' : ''}
                                                    </p>
                                                )}
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 13, color: '#666' }}>
                                                    {event.startAt && (
                                                        <span>📅 Start: {new Date(event.startAt).toLocaleString()}</span>
                                                    )}
                                                    {event.endAt && (
                                                        <span>🏁 End: {new Date(event.endAt).toLocaleString()}</span>
                                                    )}
                                                    {event.registrationDeadline && (
                                                        <span>⏰ Registration closes: {new Date(event.registrationDeadline).toLocaleString()}</span>
                                                    )}
                                                    {event.location && (
                                                        <span>📍 {event.location}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button
                                                        onClick={() => {
                                                            setEditingEvent(event);
                                                            setShowEditEvent(true);
                                                        }}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            background: '#007bff', 
                                                            color: 'white', 
                                                            border: 'none', 
                                                            borderRadius: 4, 
                                                            cursor: 'pointer',
                                                            fontSize: 12
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteEvent(event._id)}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            background: '#dc3545', 
                                                            color: 'white', 
                                                            border: 'none', 
                                                            borderRadius: 4, 
                                                            cursor: 'pointer',
                                                            fontSize: 12
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button
                                                        onClick={() => endRegistrationNow(event)}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            background: '#ffc107', 
                                                            color: 'black', 
                                                            border: 'none', 
                                                            borderRadius: 4, 
                                                            cursor: 'pointer',
                                                            fontSize: 12,
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        End Registration Now
                                                    </button>
                                                    <button
                                                        onClick={() => extendRegistration(event)}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            background: '#28a745', 
                                                            color: 'white', 
                                                            border: 'none', 
                                                            borderRadius: 4, 
                                                            cursor: 'pointer',
                                                            fontSize: 12
                                                        }}
                                                    >
                                                        Extend Registration
                                                    </button>
                                                </div>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button
                                                        onClick={() => loadEventRegistrations(event._id)}
                                                        style={{ 
                                                            padding: '6px 12px', 
                                                            background: '#17a2b8', 
                                                            color: 'white', 
                                                            border: 'none', 
                                                            borderRadius: 4, 
                                                            cursor: 'pointer',
                                                            fontSize: 12
                                                        }}
                                                    >
                                                        📋 View Registrations
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Registrations List */}
                                        {eventRegistrations[event._id] !== undefined && (
                                            <div style={{
                                                marginTop: 12,
                                                padding: 12,
                                                background: 'white',
                                                border: '1px solid #e0e0e0',
                                                borderRadius: 6
                                            }}>
                                                <h4 style={{ margin: '0 0 8px 0', fontSize: 14, fontWeight: 'bold' }}>
                                                    Registered Users ({eventRegistrations[event._id]?.length || 0})
                                                </h4>
                                                {loadingRegistrations[event._id] ? (
                                                    <p style={{ margin: 0, fontSize: 13, color: '#666' }}>Loading...</p>
                                                ) : eventRegistrations[event._id]?.length === 0 ? (
                                                    <p style={{ margin: 0, fontSize: 13, color: '#666' }}>No registrations yet</p>
                                                ) : (
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                                        {eventRegistrations[event._id].map((reg) => (
                                                            <div key={reg._id} style={{
                                                                padding: '6px 12px',
                                                                background: '#f8f9fa',
                                                                border: '1px solid #e0e0e0',
                                                                borderRadius: 4,
                                                                fontSize: 13
                                                            }}>
                                                                <strong>{reg.user.name}</strong> ({reg.user.username})
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Gallery Tab */}
                {activeTab === 'gallery' && (
                    <div style={{ 
                        background: 'white', 
                        padding: 20, 
                        borderRadius: 8,
                        border: '1px solid #eee'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0 }}>Gallery Photos</h2>
                            <button 
                                onClick={() => setShowGalleryUpload(!showGalleryUpload)}
                                style={{ 
                                    padding: '8px 16px', 
                                    background: '#007bff', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: 4, 
                                    cursor: 'pointer' 
                                }}
                            >
                                Upload Photo
                            </button>
                        </div>
                        {galleryImages.length === 0 ? (
                            <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                                No photos in gallery yet. Upload some photos to get started.
                            </p>
                        ) : (
                            <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                                gap: 16 
                            }}>
                                {galleryImages.map((image) => (
                                    <div key={image._id} style={{ position: 'relative' }}>
                                        <img 
                                            src={image.imageUrl}
                                            alt={image.caption || 'Gallery photo'}
                                            style={{ 
                                                width: '100%', 
                                                height: 200, 
                                                objectFit: 'cover',
                                                borderRadius: 8
                                            }}
                                        />
                                        <button
                                            onClick={() => handleDeleteGalleryImage(image._id)}
                                            style={{
                                                position: 'absolute',
                                                top: 8,
                                                right: 8,
                                                padding: '4px 8px',
                                                background: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: 4,
                                                cursor: 'pointer',
                                                fontSize: 12
                                            }}
                                        >
                                            Delete
                                        </button>
                                        {image.caption && (
                                            <p style={{ 
                                                marginTop: 8, 
                                                fontSize: 13, 
                                                color: '#666' 
                                            }}>
                                                {image.caption}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Alumni Tab */}
                {activeTab === 'alumni' && (
                    <div style={{ 
                        background: 'white', 
                        padding: 20, 
                        borderRadius: 8,
                        border: '1px solid #eee'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0 }}>Alumni</h2>
                            <button 
                                onClick={() => setShowAlumniUpload(!showAlumniUpload)}
                                style={{ 
                                    padding: '8px 16px', 
                                    background: '#007bff', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: 4, 
                                    cursor: 'pointer' 
                                }}
                            >
                                Add Alumni
                            </button>
                        </div>
                        {alumni.length === 0 ? (
                            <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                                No alumni added yet. Click "Add Alumni" to get started.
                            </p>
                        ) : (
                            <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
                                gap: 16 
                            }}>
                                {alumni.map((alumnus) => (
                                    <div key={alumnus._id} style={{ 
                                        textAlign: 'center',
                                        position: 'relative'
                                    }}>
                                        <img 
                                            src={alumnus.photoUrl}
                                            alt={alumnus.name}
                                            style={{ 
                                                width: 150, 
                                                height: 150, 
                                                borderRadius: '50%',
                                                objectFit: 'cover',
                                                border: '3px solid #007bff',
                                                margin: '0 auto'
                                            }}
                                        />
                                        {alumnus.isFounder && (
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 20,
                                                background: 'gold',
                                                color: '#333',
                                                padding: '2px 8px',
                                                borderRadius: 4,
                                                fontSize: 10,
                                                fontWeight: 'bold'
                                            }}>
                                                FOUNDER
                                            </div>
                                        )}
                                        <button
                                            onClick={() => handleDeleteAlumni(alumnus._id)}
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 20,
                                                background: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: 30,
                                                height: 30,
                                                cursor: 'pointer',
                                                fontSize: 12
                                            }}
                                        >
                                            ×
                                        </button>
                                        <h4 style={{ marginTop: 12, marginBottom: 4 }}>{alumnus.name}</h4>
                                        {alumnus.designation && (
                                            <p style={{ fontSize: 13, color: '#666', marginBottom: 4 }}>{alumnus.designation}</p>
                                        )}
                                        {alumnus.yearGraduated && (
                                            <p style={{ fontSize: 12, color: '#999' }}>{alumnus.yearGraduated}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Hiring Tab */}
                {activeTab === 'hiring' && (
                    <div style={{ 
                        background: 'white', 
                        padding: 20, 
                        borderRadius: 8,
                        border: '1px solid #eee'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ margin: 0 }}>Hiring Status</h2>
                            <button 
                                onClick={() => setShowHiringModal(true)}
                                style={{ 
                                    padding: '8px 16px', 
                                    background: '#007bff', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: 4, 
                                    cursor: 'pointer' 
                                }}
                            >
                                {hiringStatus?.isHiring ? 'Update Hiring' : 'Start Hiring'}
                            </button>
                        </div>

                        {hiringStatus ? (
                            <div style={{
                                padding: 20,
                                background: hiringStatus.isHiring ? '#d4edda' : '#f8d7da',
                                border: `1px solid ${hiringStatus.isHiring ? '#c3e6cb' : '#f5c6cb'}`,
                                borderRadius: 8,
                                marginBottom: 24
                            }}>
                                <h3 style={{ 
                                    color: hiringStatus.isHiring ? '#155724' : '#721c24',
                                    marginTop: 0,
                                    marginBottom: 16
                                }}>
                                    {hiringStatus.isHiring ? '✓ Currently Hiring' : '✗ Not Currently Hiring'}
                                </h3>
                                
                                {hiringStatus.hiringDeadline && (
                                    <p style={{ marginBottom: 8 }}>
                                        <strong>Hiring Ends:</strong> {new Date(hiringStatus.hiringDeadline).toLocaleString()}
                                    </p>
                                )}
                                
                                {hiringStatus.hiringDescription && (
                                    <div style={{ marginTop: 12 }}>
                                        <strong>Description:</strong>
                                        <p style={{ marginTop: 4, color: '#333' }}>
                                            {hiringStatus.hiringDescription}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                                No hiring status set. Click "Start Hiring" to begin.
                            </p>
                        )}

                        {/* Applications Table */}
                        <div style={{ 
                            background: 'white', 
                            padding: 20, 
                            borderRadius: 8,
                            border: '1px solid #eee'
                        }}>
                            <h3 style={{ marginTop: 0, marginBottom: 20 }}>Applications ({applications.filter(app => app.status === 'pending').length})</h3>
                            
                            {applications.filter(app => app.status === 'pending').length === 0 ? (
                                <p style={{ color: '#666', textAlign: 'center', padding: 40 }}>
                                    No pending applications.
                                </p>
                            ) : (
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid #eee', background: '#f8f9fa' }}>
                                                <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>User</th>
                                                <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Username</th>
                                                <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Email</th>
                                                <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Applied At</th>
                                                <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Status</th>
                                                <th style={{ textAlign: 'center', padding: '12px 8px', fontSize: 14, fontWeight: '600' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {applications.filter(app => app.status === 'pending').map((app) => (
                                                <tr key={app._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                                    <td style={{ padding: '12px 8px', fontSize: 14 }}>
                                                        {app.user?.name || 'Unknown'}
                                                    </td>
                                                    <td style={{ padding: '12px 8px', fontSize: 14, color: '#666' }}>
                                                        @{app.user?.username || 'unknown'}
                                                    </td>
                                                    <td style={{ padding: '12px 8px', fontSize: 14 }}>
                                                        {app.user?.email || '-'}
                                                    </td>
                                                    <td style={{ padding: '12px 8px', fontSize: 14, color: '#666' }}>
                                                        {new Date(app.appliedAt).toLocaleString()}
                                                    </td>
                                                    <td style={{ padding: '12px 8px' }}>
                                                        <span style={{ 
                                                            padding: '4px 12px', 
                                                            borderRadius: 12,
                                                            fontSize: 12,
                                                            fontWeight: '600',
                                                            background: app.status === 'approved' ? '#d4edda' : 
                                                                      app.status === 'rejected' ? '#f8d7da' : '#fff3cd',
                                                            color: app.status === 'approved' ? '#155724' : 
                                                                   app.status === 'rejected' ? '#721c24' : '#856404'
                                                        }}>
                                                            {app.status.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                                            <button
                                                                onClick={() => handleApproveClick(app)}
                                                                disabled={app.status === 'approved'}
                                                                style={{ 
                                                                    padding: '6px 12px', 
                                                                    background: app.status === 'approved' ? '#6c757d' : '#28a745', 
                                                                    color: 'white', 
                                                                    border: 'none', 
                                                                    borderRadius: 4, 
                                                                    cursor: app.status === 'approved' ? 'not-allowed' : 'pointer',
                                                                    fontSize: 12,
                                                                    opacity: app.status === 'approved' ? 0.6 : 1
                                                                }}
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleRejectClick(app)}
                                                                disabled={app.status === 'rejected'}
                                                                style={{ 
                                                                    padding: '6px 12px', 
                                                                    background: app.status === 'rejected' ? '#6c757d' : '#dc3545', 
                                                                    color: 'white', 
                                                                    border: 'none', 
                                                                    borderRadius: 4, 
                                                                    cursor: app.status === 'rejected' ? 'not-allowed' : 'pointer',
                                                                    fontSize: 12,
                                                                    opacity: app.status === 'rejected' ? 0.6 : 1
                                                                }}
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Hiring Modal */}
            {showHiringModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 500
                    }}>
                        <h2 style={{ marginTop: 0 }}>Manage Hiring</h2>
                        <HiringForm 
                            clubId={id}
                            hiringStatus={hiringStatus}
                            onClose={() => setShowHiringModal(false)}
                            onSuccess={() => {
                                setShowHiringModal(false);
                                loadHiringStatus();
                            }}
                            onSubmit={handleUpdateHiring}
                        />
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && selectedApplication && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1001
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 400
                    }}>
                        <h2 style={{ marginTop: 0 }}>Reject Application</h2>
                        
                        <div style={{ marginBottom: 16 }}>
                            <p><strong>User:</strong> {selectedApplication.user?.name || 'Unknown'}</p>
                            <p><strong>Username:</strong> @{selectedApplication.user?.username || 'unknown'}</p>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
                                Rejection Message (optional)
                            </label>
                            <textarea
                                id="rejection-message"
                                rows={4}
                                placeholder="Enter a message explaining why the application was rejected..."
                                style={{
                                    width: '100%',
                                    padding: 8,
                                    border: '1px solid #ddd',
                                    borderRadius: 4,
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setSelectedApplication(null);
                                }}
                                style={{
                                    padding: '8px 16px',
                                    background: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 4,
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    const message = document.getElementById('rejection-message').value;
                                    handleConfirmReject(message);
                                }}
                                style={{
                                    padding: '8px 16px',
                                    background: '#dc3545',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 4,
                                    cursor: 'pointer'
                                }}
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Designation Assignment Modal */}
            {showDesignationModal && selectedApplication && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1001
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 400
                    }}>
                        <h2 style={{ marginTop: 0 }}>Approve Application</h2>
                        
                        <div style={{ marginBottom: 16 }}>
                            <p><strong>User:</strong> {selectedApplication.user?.name || 'Unknown'}</p>
                            <p><strong>Username:</strong> @{selectedApplication.user?.username || 'unknown'}</p>
                            <p><strong>Email:</strong> {selectedApplication.user?.email || '-'}</p>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
                                Assign Designation
                            </label>
                            <select
                                id="designation-select"
                                style={{
                                    width: '100%',
                                    padding: 8,
                                    border: '1px solid #ddd',
                                    borderRadius: 4,
                                    fontSize: 14
                                }}
                            >
                                <option value="Member">Member</option>
                                <option value="Executive">Executive</option>
                                <option value="Head">Head</option>
                                <option value="Secretary">Secretary</option>
                                <option value="Treasurer">Treasurer</option>
                                <option value="Vice-President">Vice-President</option>
                                <option value="President">President</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => {
                                    setShowDesignationModal(false);
                                    setSelectedApplication(null);
                                }}
                                style={{
                                    padding: '8px 16px',
                                    background: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 4,
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    const designation = document.getElementById('designation-select').value;
                                    handleUpdateApplicationStatus(selectedApplication._id, 'approved', designation);
                                }}
                                style={{
                                    padding: '8px 16px',
                                    background: '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: 4,
                                    cursor: 'pointer'
                                }}
                            >
                                Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Alumni Upload Modal */}
            {showAlumniUpload && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 500
                    }}>
                        <h2 style={{ marginTop: 0 }}>Add Alumni</h2>
                        <AlumniUploadForm 
                            clubId={id}
                            onClose={() => setShowAlumniUpload(false)}
                            onSuccess={() => {
                                setShowAlumniUpload(false);
                                loadAlumni();
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Gallery Upload Modal */}
            {showGalleryUpload && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 500
                    }}>
                        <h2 style={{ marginTop: 0 }}>Upload Gallery Photo</h2>
                        <GalleryUploadForm 
                            clubId={id}
                            onClose={() => setShowGalleryUpload(false)}
                            onSuccess={() => {
                                setShowGalleryUpload(false);
                                loadGalleryImages();
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Edit Event Modal */}
            {showEditEvent && editingEvent && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 600,
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <h2 style={{ marginTop: 0 }}>Edit Event</h2>
                        <EventForm 
                            clubId={id}
                            event={editingEvent}
                            onClose={() => {
                                setShowEditEvent(false);
                                setEditingEvent(null);
                            }}
                            onSuccess={() => {
                                setShowEditEvent(false);
                                setEditingEvent(null);
                                loadEvents();
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Event Creation Modal */}
            {showCreateEvent && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: 24,
                        borderRadius: 8,
                        width: '90%',
                        maxWidth: 600,
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <h2 style={{ marginTop: 0 }}>Create New Event</h2>
                        <EventForm 
                            clubId={id}
                            onClose={() => setShowCreateEvent(false)}
                            onSuccess={() => {
                                setShowCreateEvent(false);
                                loadEvents();
                                setActiveTab('events'); // Switch to events tab
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

// Event Creation/Edit Form Component
function EventForm({ clubId, event, onClose, onSuccess }) {
    const isEditing = !!event;
    
    const [formData, setFormData] = useState({
        title: event?.title || '',
        description: event?.description || '',
        notice: event?.notice || '',
        location: event?.location || '',
        startAt: event?.startAt ? new Date(event.startAt).toISOString().slice(0, 16) : '',
        endAt: event?.endAt ? new Date(event.endAt).toISOString().slice(0, 16) : '',
        registrationDeadline: event?.registrationDeadline ? new Date(event.registrationDeadline).toISOString().slice(0, 16) : ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('adminToken');
            const url = isEditing 
                ? `${API_URL}/events/${event._id}`
                : `${API_URL}/events`;
            
            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    clubId,
                    ...formData
                })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || `Failed to ${isEditing ? 'update' : 'create'} event`);
            }

            onSuccess();
        } catch (e) {
            console.error(`Error ${isEditing ? 'updating' : 'creating'} event:`, e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Event Title *
                </label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Description
                </label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Notice Section
                </label>
                <textarea
                    name="notice"
                    value={formData.notice}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Additional event details, requirements, or important notices..."
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Location
                </label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Event Start Date & Time *
                </label>
                <input
                    type="datetime-local"
                    name="startAt"
                    value={formData.startAt}
                    onChange={handleChange}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Event End Date & Time
                </label>
                <input
                    type="datetime-local"
                    name="endAt"
                    value={formData.endAt}
                    onChange={handleChange}
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Registration Deadline *
                </label>
                <input
                    type="datetime-local"
                    name="registrationDeadline"
                    value={formData.registrationDeadline}
                    onChange={handleChange}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
                <small style={{ color: '#666' }}>
                    Registration will close at this time
                </small>
            </div>

            {error && (
                <div style={{ 
                    color: '#dc3545', 
                    marginBottom: 16, 
                    padding: 8, 
                    background: '#f8d7da', 
                    border: '1px solid #f5c6cb', 
                    borderRadius: 4 
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        padding: '8px 16px',
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                    }}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: '8px 16px',
                        background: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Event' : 'Create Event')}
                </button>
            </div>
        </form>
    );
}

// Gallery Upload Form Component
function GalleryUploadForm({ clubId, onClose, onSuccess }) {
    const [file, setFile] = useState(null);
    const [caption, setCaption] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 5 * 1024 * 1024) {
                setError('File size must be less than 5MB');
                return;
            }
            setFile(selectedFile);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a photo');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('adminToken');
            const formData = new FormData();
            formData.append('photo', file);
            if (caption) {
                formData.append('caption', caption);
            }

            const res = await fetch(`${API_URL}/admin/clubs/${clubId}/gallery`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to upload photo');
            }

            onSuccess();
        } catch (e) {
            console.error('Error uploading photo:', e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Photo *
                </label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Caption (optional)
                </label>
                <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    rows={3}
                    placeholder="Add a caption for this photo..."
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            {error && (
                <div style={{ 
                    color: '#dc3545', 
                    marginBottom: 16, 
                    padding: 8, 
                    background: '#f8d7da', 
                    border: '1px solid #f5c6cb', 
                    borderRadius: 4 
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        padding: '8px 16px',
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                    }}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: '8px 16px',
                        background: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? 'Uploading...' : 'Upload'}
                </button>
            </div>
        </form>
    );
}

// Alumni Upload Form Component
function AlumniUploadForm({ clubId, onClose, onSuccess }) {
    const [file, setFile] = useState(null);
    const [name, setName] = useState('');
    const [designation, setDesignation] = useState('');
    const [yearGraduated, setYearGraduated] = useState('');
    const [isFounder, setIsFounder] = useState(false);
    const [bio, setBio] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 5 * 1024 * 1024) {
                setError('File size must be less than 5MB');
                return;
            }
            setFile(selectedFile);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !name) {
            setError('Please select a photo and enter a name');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('adminToken');
            const formData = new FormData();
            formData.append('photo', file);
            formData.append('name', name);
            if (designation) formData.append('designation', designation);
            if (yearGraduated) formData.append('yearGraduated', yearGraduated);
            formData.append('isFounder', isFounder);
            if (bio) formData.append('bio', bio);

            const res = await fetch(`${API_URL}/admin/clubs/${clubId}/alumni`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to add alumnus');
            }

            onSuccess();
        } catch (e) {
            console.error('Error adding alumnus:', e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Photo *
                </label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Name *
                </label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Designation (e.g., Former President)
                </label>
                <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Former President"
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Year Graduated
                </label>
                <input
                    type="number"
                    value={yearGraduated}
                    onChange={(e) => setYearGraduated(e.target.value)}
                    placeholder="2024"
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                        type="checkbox"
                        checked={isFounder}
                        onChange={(e) => setIsFounder(e.target.checked)}
                        style={{ width: 16, height: 16 }}
                    />
                    <span style={{ fontWeight: 'bold' }}>Mark as Founder</span>
                </label>
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                    Bio (optional)
                </label>
                <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    placeholder="Brief bio about the alumnus..."
                    style={{
                        width: '100%',
                        padding: 8,
                        border: '1px solid #ddd',
                        borderRadius: 4
                    }}
                />
            </div>

            {error && (
                <div style={{ 
                    color: '#dc3545', 
                    marginBottom: 16, 
                    padding: 8, 
                    background: '#f8d7da', 
                    border: '1px solid #f5c6cb', 
                    borderRadius: 4 
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        padding: '8px 16px',
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                    }}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: '8px 16px',
                        background: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? 'Adding...' : 'Add Alumni'}
                </button>
            </div>
        </form>
    );
}

// Hiring Form Component
function HiringForm({ clubId, hiringStatus, onClose, onSuccess, onSubmit }) {
    const [isHiring, setIsHiring] = useState(hiringStatus?.isHiring || false);
    const [deadline, setDeadline] = useState(
        hiringStatus?.hiringDeadline 
            ? new Date(hiringStatus.hiringDeadline).toISOString().slice(0, 16) 
            : ''
    );
    const [description, setDescription] = useState(hiringStatus?.hiringDescription || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await onSubmit({
                isHiring,
                hiringDeadline: deadline || null,
                hiringDescription: description
            });
            onSuccess();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                        type="checkbox"
                        checked={isHiring}
                        onChange={(e) => setIsHiring(e.target.checked)}
                        style={{ width: 18, height: 18 }}
                    />
                    <span style={{ fontWeight: 'bold', fontSize: 16 }}>Currently Hiring</span>
                </label>
            </div>

            {isHiring && (
                <>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                            Hiring Deadline
                        </label>
                        <input
                            type="datetime-local"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            style={{
                                width: '100%',
                                padding: 8,
                                border: '1px solid #ddd',
                                borderRadius: 4
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
                            Description (optional)
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            placeholder="Add details about the hiring process, requirements, etc..."
                            style={{
                                width: '100%',
                                padding: 8,
                                border: '1px solid #ddd',
                                borderRadius: 4
                            }}
                        />
                    </div>
                </>
            )}

            {error && (
                <div style={{ 
                    color: '#dc3545', 
                    marginBottom: 16, 
                    padding: 8, 
                    background: '#f8d7da', 
                    border: '1px solid #f5c6cb', 
                    borderRadius: 4 
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        padding: '8px 16px',
                        background: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                    }}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: '8px 16px',
                        background: isHiring ? '#007bff' : '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? 'Saving...' : (isHiring ? 'Start Hiring' : 'Stop Hiring')}
                </button>
            </div>
        </form>
    );
}
