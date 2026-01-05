import React, { useState, useEffect } from 'react';
import { getEventStatus, getTimeUntilDeadline, formatTimeRemaining, formatEventDate, canRegisterForEvent } from '../utils/eventUtils';

export default function EventCard({ event, onRegister, userRegistrations = [] }) {
    const [timeRemaining, setTimeRemaining] = useState(null);
    const [eventStatus, setEventStatus] = useState(null);

    useEffect(() => {
        // Calculate initial status and time remaining
        setEventStatus(getEventStatus(event));
        setTimeRemaining(getTimeUntilDeadline(event.registrationDeadline));

        // Update countdown every minute
        const interval = setInterval(() => {
            setTimeRemaining(getTimeUntilDeadline(event.registrationDeadline));
            setEventStatus(getEventStatus(event));
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [event]);

    const handleRegister = () => {
        if (canRegisterForEvent(event, userRegistrations)) {
            onRegister(event);
        }
    };

    const canRegister = canRegisterForEvent(event, userRegistrations);
    // Check if user is registered (reg.event is a populated object from API)
    const isRegistered = userRegistrations.some(reg => {
        // The event field is populated, so it's an object with _id
        const regEventId = typeof reg.event === 'object' ? reg.event._id : reg.event;
        const eventId = event._id;
        return String(regEventId) === String(eventId);
    });

    // Debug logging
    if (userRegistrations.length > 0) {
        console.log('EventCard Debug:', {
            eventId: event._id,
            userRegistrations: userRegistrations.map(r => ({ 
                regId: r._id, 
                eventId: r.event ? (typeof r.event === 'object' ? r.event._id : r.event) : null
            })),
            isRegistered: isRegistered
        });
    }

    return (
        <div style={{
            border: '1px solid #e0e0e0',
            borderRadius: 12,
            padding: 20,
            marginBottom: 16,
            background: 'white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            position: 'relative',
            transition: 'all 0.2s ease'
        }}>
            {/* Status Dot and Label */}
            <div style={{
                position: 'absolute',
                top: 16,
                right: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 6
            }}>
                <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: eventStatus?.dotColor || '#6c757d'
                }} />
                <span style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: eventStatus?.color || '#6c757d'
                }}>
                    {eventStatus?.label || 'Unknown'}
                </span>
            </div>

            {/* Event Title */}
            <h3 style={{
                margin: '0 0 8px 0',
                fontSize: 20,
                fontWeight: '600',
                color: '#333',
                paddingRight: 100 // Make space for status
            }}>
                {event.title}
            </h3>

            {/* Event Details */}
            <div style={{ marginBottom: 12 }}>
                <div style={{ marginBottom: 4 }}>
                    <strong>📅 Start:</strong> {formatEventDate(event.startAt)}
                </div>
                {event.endAt && (
                    <div style={{ marginBottom: 4 }}>
                        <strong>🏁 End:</strong> {formatEventDate(event.endAt)}
                    </div>
                )}
                {event.location && (
                    <div style={{ marginBottom: 4 }}>
                        <strong>📍 Location:</strong> {event.location}
                    </div>
                )}
            </div>

            {/* Description */}
            {event.description && (
                <div style={{
                    marginBottom: 12,
                    color: '#666',
                    lineHeight: 1.5
                }}>
                    {event.description}
                </div>
            )}

            {/* Notice Section */}
            {event.notice && (
                <div style={{
                    marginBottom: 16,
                    padding: 12,
                    background: '#f8f9fa',
                    border: '1px solid #e9ecef',
                    borderRadius: 6,
                    fontSize: 14
                }}>
                    <strong style={{ color: '#495057' }}>📢 Notice:</strong>
                    <div style={{ marginTop: 4, color: '#6c757d' }}>
                        {event.notice}
                    </div>
                </div>
            )}

            {/* Registration Section */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 12,
                borderTop: '1px solid #e9ecef'
            }}>
                <div style={{ flex: 1 }}>
                    {timeRemaining && !timeRemaining.expired ? (
                        <div style={{ fontSize: 14, color: '#666' }}>
                            {formatTimeRemaining(timeRemaining)}
                        </div>
                    ) : (
                        <div style={{ fontSize: 14, color: '#dc3545', fontWeight: '500' }}>
                            Registration Closed
                        </div>
                    )}
                </div>

                <div>
                    {isRegistered ? (
                        <button
                            disabled
                            style={{
                                padding: '8px 20px',
                                background: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: 6,
                                cursor: 'not-allowed',
                                fontWeight: '500',
                                fontSize: 14,
                                opacity: 0.8
                            }}
                        >
                            ✓ Registered
                        </button>
                    ) : canRegister ? (
                        <button
                            onClick={handleRegister}
                            style={{
                                padding: '8px 20px',
                                background: '#007bff',
                                color: 'white',
                                border: 'none',
                                borderRadius: 6,
                                cursor: 'pointer',
                                fontWeight: '500',
                                fontSize: 14,
                                transition: 'background 0.2s ease'
                            }}
                            onMouseOver={(e) => e.target.style.background = '#0056b3'}
                            onMouseOut={(e) => e.target.style.background = '#007bff'}
                        >
                            Register Now
                        </button>
                    ) : (
                        <button
                            disabled
                            style={{
                                padding: '8px 20px',
                                background: '#6c757d',
                                color: 'white',
                                border: 'none',
                                borderRadius: 6,
                                cursor: 'not-allowed',
                                fontWeight: '500',
                                fontSize: 14,
                                opacity: 0.6
                            }}
                        >
                            Registrations Closed
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
