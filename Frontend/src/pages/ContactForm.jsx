import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowLeft, User, Mail, Phone, Calendar, Heart, MessageSquare } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ContactForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthday, setBirthday] = useState('');
  const [relationship, setRelationship] = useState('Friend');
  const [status, setStatus] = useState('Active');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isEdit) {
      const fetchContact = async () => {
        try {
          const response = await axios.get(`${API_URL}/contacts/${id}`);
          const contact = response.data.contact;
          setName(contact.name || '');
          setEmail(contact.email || '');
          setPhone(contact.phone || '');
          setBirthday(contact.birthday || '');
          setRelationship(contact.relationship || 'Friend');
          setStatus(contact.status || 'Active');
          setNotes(contact.notes || '');
        } catch (err) {
          console.error(err);
          setError('Could not retrieve contact details');
        } finally {
          setLoading(false);
        }
      };
      fetchContact();
    }
  }, [id, isEdit, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      setError('Name is required');
      return;
    }

    setError('');
    setSubmitting(true);

    const payload = {
      name,
      email: email || null,
      phone: phone || null,
      birthday: birthday || null,
      relationship,
      status,
      notes: notes || null,
    };

    try {
      if (isEdit) {
        await axios.put(`${API_URL}/contacts/${id}`, payload);
        navigate(`/contacts/${id}`);
      } else {
        const response = await axios.post(`${API_URL}/contacts`, payload);
        navigate(`/contacts/${response.data.contact.id}`);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to save contact');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '640px', padding: '40px 24px', animation: 'fadeIn 0.4s ease-out' }}>
      <Link
        to={isEdit ? `/contacts/${id}` : '/'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-secondary)',
          textDecoration: 'none',
          marginBottom: '24px',
          fontWeight: 600,
        }}
      >
        <ArrowLeft size={16} /> Back to {isEdit ? 'Contact Details' : 'Dashboard'}
      </Link>

      <div className="glass-card" style={{ padding: '40px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '28px', background: 'linear-gradient(135deg, var(--primary), var(--pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {isEdit ? 'Edit Contact' : 'Create Contact'}
        </h2>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name *</label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                id="name"
                type="text"
                className="form-input"
                style={{ paddingLeft: '42px' }}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                id="email"
                type="email"
                className="form-input"
                style={{ paddingLeft: '42px' }}
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="phone">Phone Number</label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                id="phone"
                type="tel"
                className="form-input"
                style={{ paddingLeft: '42px' }}
                placeholder="+1 (555) 019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="birthday">Birthday</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                id="birthday"
                type="date"
                className="form-input"
                style={{ paddingLeft: '42px' }}
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="relationship">Relationship</label>
              <select
                id="relationship"
                className="form-input"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
              >
                <option value="Friend">Friend</option>
                <option value="Family">Family</option>
                <option value="Colleague">Colleague</option>
                <option value="Mentor">Mentor</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="status">Status</label>
              <select
                id="status"
                className="form-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '32px' }}>
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              className="form-input form-textarea"
              placeholder="Write interesting things about them, hobbies, topics you talked about..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={submitting}>
            {submitting ? 'Saving Contact...' : 'Save Contact'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ContactForm;
