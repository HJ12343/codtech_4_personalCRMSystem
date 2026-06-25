import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowRight, Search, Users, Calendar, MessageSquare, Plus, PhoneCall } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Landing = () => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [relationFilter, setRelationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const [contactsRes, tasksRes] = await Promise.all([
          axios.get(`${API_URL}/contacts`),
          axios.get(`${API_URL}/tasks?completed=false`),
        ]);
        setContacts(contactsRes.data.contacts);
        setTasks(tasksRes.data.tasks);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Could not load CRM data. Please make sure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleToggleTask = async (id, currentStatus) => {
    try {
      await axios.put(`${API_URL}/tasks/${id}`, { completed: !currentStatus });
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  const getRelationBadgeClass = (relation) => {
    switch (relation?.toLowerCase()) {
      case 'friend': return 'badge-skyblue';
      case 'family': return 'badge-pink';
      case 'colleague': return 'badge-cyan';
      default: return 'badge-skyblue';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'badge-success';
      case 'warm': return 'badge-warning';
      case 'cold': return 'badge-danger';
      default: return 'badge-success';
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(search.toLowerCase()) ||
      (contact.email && contact.email.toLowerCase().includes(search.toLowerCase())) ||
      (contact.phone && contact.phone.includes(search));

    const matchesRelation = relationFilter === 'All' || contact.relationship === relationFilter;
    const matchesStatus = statusFilter === 'All' || contact.status === statusFilter;

    return matchesSearch && matchesRelation && matchesStatus;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
        <section className="hero">
          <h1 className="hero-title">
            Build deeper, meaningful connections. <span>Pulse by Pulse.</span>
          </h1>
          <p className="hero-subtitle">
            AuraCRM is a minimal, glassmorphic personal relationships manager. Track interactions, schedule follow-ups, and keep details close.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary">
              Get Started for Free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', padding: '40px 0 80px' }}>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div className="avatar" style={{ marginBottom: '16px', background: 'var(--primary-light)' }}>
              <Users size={20} color="var(--primary)" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Contact Registry</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Organize your friends, colleagues, mentors, and family members. Filter by relationship type and status.
            </p>
          </div>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div className="avatar" style={{ marginBottom: '16px', background: 'var(--pink-light)' }}>
              <MessageSquare size={20} color="var(--pink)" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Interaction Logging</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Log coffee catchups, calls, texts, and emails. Maintain a beautiful historical timeline of your touchpoints.
            </p>
          </div>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div className="avatar" style={{ marginBottom: '16px', background: 'var(--cyan-light)' }}>
              <Calendar size={20} color="var(--cyan)" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Task Reminders</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
              Set follow-up actions and reminders. Never forget a birthday, an email reply, or a scheduled catchup.
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="stats-grid" style={{ marginTop: '40px' }}>
        <div className="glass-card stat-card">
          <div className="stat-val">{contacts.length}</div>
          <div className="stat-label">Contacts Managed</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-val">{tasks.length}</div>
          <div className="stat-label">Pending Reminders</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-val">
            {contacts.reduce((acc, contact) => acc + (contact.relationship ? 1 : 0), 0)}
          </div>
          <div className="stat-label">Categorized Connections</div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-layout">
        <div className="sidebar-panel">
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Filters</h3>

            <div className="form-group">
              <label className="form-label">Search</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="Name, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Relationship</label>
              <select
                className="form-input"
                value={relationFilter}
                onChange={(e) => setRelationFilter(e.target.value)}
              >
                <option value="All">All Relationships</option>
                <option value="Friend">Friend</option>
                <option value="Family">Family</option>
                <option value="Colleague">Colleague</option>
                <option value="Mentor">Mentor</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="section-title">
                <Users size={22} color="var(--primary)" />
                My Contacts ({filteredContacts.length})
              </h2>
              <Link to="/contacts/new" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                <Plus size={16} /> Add Contact
              </Link>
            </div>

            {filteredContacts.length === 0 ? (
              <div className="glass-card" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <p style={{ fontWeight: 600, marginBottom: '12px' }}>No contacts found.</p>
                <p style={{ fontSize: '14px' }}>Try adjusting your filters or click Add Contact above to begin.</p>
              </div>
            ) : (
              <div className="contacts-list">
                {filteredContacts.map(contact => (
                  <div key={contact.id} className="glass-card contact-item-card">
                    <div className="contact-info">
                      <div className="avatar">
                        {contact.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <Link to={`/contacts/${contact.id}`} className="contact-name">
                          {contact.name}
                        </Link>
                        <div className="contact-detail-sub">
                          {contact.phone && <span style={{ marginRight: '12px' }}>📞 {contact.phone}</span>}
                          {contact.email && <span>✉️ {contact.email}</span>}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {contact.relationship && (
                        <span className={`badge ${getRelationBadgeClass(contact.relationship)}`}>
                          {contact.relationship}
                        </span>
                      )}
                      <span className={`badge ${getStatusBadgeClass(contact.status)}`}>
                        {contact.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="section-title">
              <Calendar size={22} color="var(--pink)" />
              Upcoming Reminders
            </h2>
            {tasks.length === 0 ? (
              <div className="glass-card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <p style={{ fontSize: '14px' }}>All caught up! No pending reminders.</p>
              </div>
            ) : (
              <div>
                {tasks.slice(0, 5).map(task => (
                  <div key={task.id} className="task-item">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleTask(task.id, task.completed)}
                    />
                    <div className="task-text">
                      <span>{task.description}</span>
                      {task.contact && (
                        <Link
                          to={`/contacts/${task.contact.id}`}
                          style={{
                            marginLeft: '8px',
                            fontSize: '12px',
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            fontWeight: 600,
                          }}
                        >
                          @{task.contact.name}
                        </Link>
                      )}
                    </div>
                    {task.dueDate && (
                      <span style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 600 }}>
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                ))}
                {tasks.length > 5 && (
                  <Link to="/tasks" className="btn btn-text" style={{ alignSelf: 'flex-start', marginTop: '8px' }}>
                    View all reminders <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
