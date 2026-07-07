import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getServiceDetail, createBooking, getConversations, getConversationMessages, sendMessage } from '../api';
import { MapPin, Star, Calendar, MessageSquare, Shield, Phone, Mail, Clock, Send, PhoneCall } from 'lucide-react';
import { getAvatarUrl } from '../utils/stockImages';
import './ServiceDetailPage.css';

export default function ServiceDetailPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Tab Selector: 'book' | 'call' | 'chat'
  const [sidebarTab, setSidebarTab] = useState('book');

  // Booking Form State
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  // Call Booking State
  const [callDate, setCallDate] = useState('');
  const [callTime, setCallTime] = useState('');
  const [callTopic, setCallTopic] = useState('General Consultation');

  // Chat State (real conversation with this service's vendor)
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    getServiceDetail(id)
      .then(data => {
        setService(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load service details.');
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, sidebarTab]);

  // Load the real conversation with this service's vendor when the Chat tab opens
  useEffect(() => {
    if (sidebarTab !== 'chat' || !user || user.role !== 'CLIENT' || !service) return;
    const token = localStorage.getItem('access_token');
    if (!token) return;

    setChatLoading(true);
    getConversations(token)
      .then(conversations => {
        const existing = conversations.find(c => c.other_party_id === service.vendor_user_id);
        if (existing) {
          return getConversationMessages(existing.id, token).then(setChatMessages);
        }
        setChatMessages([]);
      })
      .catch(() => setChatMessages([]))
      .finally(() => setChatLoading(false));
  }, [sidebarTab, user, service]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingError('');
    setBookingSuccess('');

    const token = localStorage.getItem('access_token');
    if (!token) {
      setError('You must be logged in to book services.');
      setBookingLoading(false);
      return;
    }

    try {
      const payload = {
        service: service.id,
        event_date: eventDate,
        event_location: eventLocation,
        notes: notes,
        total_price: service.price
      };
      await createBooking(payload, token);
      setBookingSuccess('Booking request sent successfully!');
      setTimeout(() => {
        navigate('/client/bookings');
      }, 1500);
    } catch (err) {
      setBookingError(err.message || 'Failed to request booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleBookCall = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingError('');
    setBookingSuccess('');

    const token = localStorage.getItem('access_token');
    if (!token) {
      setError('You must be logged in to schedule calls.');
      setBookingLoading(false);
      return;
    }

    try {
      const payload = {
        service: service.id,
        event_date: callDate,
        event_location: 'Virtual Phone Call',
        notes: `[Consultation Call] Topic: ${callTopic} at ${callTime}`,
        total_price: 0 // Consultation calls are free
      };
      await createBooking(payload, token);
      setBookingSuccess('Consultation call requested successfully!');
      setTimeout(() => {
        navigate('/client/bookings');
      }, 1500);
    } catch (err) {
      setBookingError(err.message || 'Failed to request call.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const token = localStorage.getItem('access_token');
    setChatSending(true);
    try {
      await sendMessage({ vendor_id: service.vendor_user_id, content: chatInput.trim() }, token);
      setChatInput('');
      const conversations = await getConversations(token);
      const conversation = conversations.find(c => c.other_party_id === service.vendor_user_id);
      if (conversation) {
        const updated = await getConversationMessages(conversation.id, token);
        setChatMessages(updated);
      }
    } finally {
      setChatSending(false);
    }
  };

  const getImageUrl = (coverImage) => {
    if (!coverImage) return '/venue.webp';
    if (coverImage.startsWith('http')) return coverImage;
    return `http://localhost:8000${coverImage}`;
  };

  if (loading) return <div className="loading-state"><p>Loading service details...</p></div>;
  if (error || !service) return <div className="loading-state error-state"><p>{error || 'Service not found.'}</p></div>;

  const mainImage = service.images && service.images.length > 0 
    ? getImageUrl(service.images[0].image) 
    : '/venue.webp';

  return (
    <div className="detail-page container">
      <div className="detail-grid">
        
        {/* Left Side: Information & Gallery */}
        <div className="detail-main">
          <div className="detail-hero-wrapper">
            <img src={mainImage} alt={service.name} className="detail-hero-img" />
            <span className="detail-category">{service.category}</span>
          </div>

          <div className="detail-content glass">
            <h1 className="detail-title">{service.name}</h1>
            <p className="detail-vendor">Listed by <span className="vendor-highlight">{service.vendor_name}</span></p>
            
            <div className="detail-meta-pills">
              <span className="meta-pill"><MapPin size={16} /> {service.location}</span>
              {service.average_rating > 0 && (
                <span className="meta-pill rating"><Star size={16} fill="currentColor" /> {service.average_rating} ({service.review_count} Reviews)</span>
              )}
            </div>

            <hr className="divider" />

            <h3 className="section-subtitle">About this Service</h3>
            <p className="detail-description">{service.description || 'No description available for this service.'}</p>

            {service.max_guests && (
              <div className="capacity-info">
                <strong>Capacity:</strong> Up to {service.max_guests} guests {service.min_guests ? `(minimum ${service.min_guests})` : ''}
              </div>
            )}
          </div>

          {/* Vendor Contact details block */}
          <div className="detail-contact-info glass">
            <h3 className="section-subtitle">Vendor Contact Details</h3>
            <div className="contact-details-grid">
              <div className="contact-item">
                <Mail size={18} className="contact-icon" />
                <div>
                  <strong>Email</strong>
                  <p>{service.vendor_email || 'partner@e-ihuze.rw'}</p>
                </div>
              </div>
              <div className="contact-item">
                <Phone size={18} className="contact-icon" />
                <div>
                  <strong>Phone</strong>
                  <p>{service.vendor_phone || '+250 788 000 000'}</p>
                </div>
              </div>
              <div className="contact-item">
                <MapPin size={18} className="contact-icon" />
                <div>
                  <strong>Business Address</strong>
                  <p>{service.location || 'Kigali, Rwanda'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews list */}
          <div className="detail-reviews glass">
            <h3 className="section-subtitle"><MessageSquare size={18} /> Customer Reviews</h3>
            {service.reviews && service.reviews.length > 0 ? (
              <div className="reviews-list">
                {service.reviews.map((rev, index) => (
                  <div key={index} className="review-item">
                    <div className="review-header">
                      <div className="review-avatar">
                        <img src={getAvatarUrl(rev.client_name || index)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
                      </div>
                      <div>
                        <h4 className="review-client">{rev.client_name || 'Verified Client'}</h4>
                        <div className="review-stars">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} fill={i < rev.rating ? 'currentColor' : 'none'} className={i < rev.rating ? 'star-filled' : 'star-empty'} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="review-comment">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-reviews">No reviews yet for this service.</p>
            )}
          </div>
        </div>

        {/* Right Side: Tabbed Interactive Actions Panel */}
        <div className="detail-sidebar">
          <div className="booking-panel glass">
            
            {/* Sidebar Tab switches */}
            <div className="sidebar-tabs">
              <button 
                onClick={() => setSidebarTab('book')} 
                className={`sidebar-tab-btn ${sidebarTab === 'book' ? 'active' : ''}`}
              >
                Book Service
              </button>
              <button 
                onClick={() => setSidebarTab('call')} 
                className={`sidebar-tab-btn ${sidebarTab === 'call' ? 'active' : ''}`}
              >
                Book a Call
              </button>
              <button 
                onClick={() => setSidebarTab('chat')} 
                className={`sidebar-tab-btn ${sidebarTab === 'chat' ? 'active' : ''}`}
              >
                Chat
              </button>
            </div>

            <hr className="divider" />

            {bookingSuccess && <div className="auth-alert success">{bookingSuccess}</div>}
            {bookingError && <div className="auth-alert error">{bookingError}</div>}

            {/* TAB 1: Booking Form */}
            {sidebarTab === 'book' && (
              <>
                <div className="panel-pricing">
                  <span className="panel-price">{parseFloat(service.price).toLocaleString()} RWF</span>
                  <span className="panel-unit">/ {service.price_description || 'event'}</span>
                </div>
                
                <hr className="divider" />

                {user ? (
                  user.role === 'CLIENT' ? (
                    <form className="booking-form" onSubmit={handleBooking}>
                      <div className="form-group">
                        <label><Calendar size={14} /> Event Date</label>
                        <input 
                          type="date" 
                          className="form-input" 
                          value={eventDate}
                          onChange={e => setEventDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label><MapPin size={14} /> Event Location</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="e.g. Kigali Serena Hotel" 
                          value={eventLocation}
                          onChange={e => setEventLocation(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Additional Notes (Optional)</label>
                        <textarea 
                          className="form-input" 
                          placeholder="Share details about your setup timeline or requirements..." 
                          rows="4"
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary booking-submit"
                        disabled={bookingLoading}
                      >
                        {bookingLoading ? 'Sending Request...' : 'Book Service'}
                      </button>
                    </form>
                  ) : (
                    <div className="vendor-restriction">
                      <Shield size={24} className="shield-icon" />
                      <p>You are logged in with a <strong>Vendor Account</strong>. Vendors cannot create bookings for other vendors.</p>
                    </div>
                  )
                ) : (
                  <div className="login-prompt">
                    <p>Log in with your Client account to request bookings and connect with this creator.</p>
                    <button onClick={() => navigate('/login')} className="btn btn-primary login-btn">
                      Log In to Book
                    </button>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: Book a Consultation Call Form */}
            {sidebarTab === 'call' && (
              <>
                <div className="panel-pricing">
                  <span className="panel-price">Free Consultation</span>
                  <span className="panel-unit">/ 15 min call</span>
                </div>
                
                <hr className="divider" />

                {user ? (
                  user.role === 'CLIENT' ? (
                    <form className="booking-form" onSubmit={handleBookCall}>
                      <div className="form-group">
                        <label><Calendar size={14} /> Call Date</label>
                        <input 
                          type="date" 
                          className="form-input" 
                          value={callDate}
                          onChange={e => setCallDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label><Clock size={14} /> Preferred Time Slot</label>
                        <input 
                          type="time" 
                          className="form-input" 
                          value={callTime}
                          onChange={e => setCallTime(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Consultation Topic</label>
                        <select 
                          className="form-input" 
                          value={callTopic}
                          onChange={e => setCallTopic(e.target.value)}
                        >
                          <option value="General Consultation">General Consultation</option>
                          <option value="Pricing & Packages">Pricing & Packages</option>
                          <option value="Venue Walkthrough">Venue Walkthrough</option>
                          <option value="Date Availability Check">Date Availability Check</option>
                        </select>
                      </div>

                      <button 
                        type="submit" 
                        className="btn btn-primary booking-submit"
                        disabled={bookingLoading}
                      >
                        {bookingLoading ? 'Scheduling...' : 'Request Consultation Call'}
                      </button>
                    </form>
                  ) : (
                    <div className="vendor-restriction">
                      <Shield size={24} className="shield-icon" />
                      <p>Vendors cannot request consultation calls.</p>
                    </div>
                  )
                ) : (
                  <div className="login-prompt">
                    <p>Log in with your Client account to schedule a consultation call with this vendor.</p>
                    <button onClick={() => navigate('/login')} className="btn btn-primary login-btn">
                      Log In to Schedule
                    </button>
                  </div>
                )}
              </>
            )}

            {/* TAB 3: Interactive Discussion Chat */}
            {sidebarTab === 'chat' && (
              <div className="chat-container">
                <div className="chat-header-status">
                  <span className="status-indicator online" />
                  <div>
                    <strong>{service.vendor_name}</strong>
                    <p>Typically replies in minutes</p>
                  </div>
                </div>

                <div className="chat-history">
                  {chatMessages.length === 0 && !chatLoading && (
                    <p className="no-reviews">Send a message to start chatting with {service.vendor_name}.</p>
                  )}
                  {chatMessages.map(msg => (
                    <div key={msg.id} className={`chat-bubble-wrapper ${msg.sender_email === user?.email ? 'client' : 'vendor'}`}>
                      <div className="chat-bubble">
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="chat-bubble-wrapper vendor">
                      <div className="chat-bubble loading">
                        <span className="dot" />
                        <span className="dot" />
                        <span className="dot" />
                      </div>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {user && user.role === 'CLIENT' ? (
                  <form className="chat-input-bar" onSubmit={handleSendMessage}>
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="chat-input-field"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      required
                    />
                    <button type="submit" className="chat-send-btn" disabled={chatSending}>
                      <Send size={16} />
                    </button>
                  </form>
                ) : (
                  <div className="login-prompt small-prompt">
                    <p>Please log in to chat with this provider.</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
