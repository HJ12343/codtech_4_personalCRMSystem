import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowLeft, Edit2, Trash2, Calendar, Phone, Mail, Award, MessageSquare, Plus, Clock } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const ContactDetails = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [logType, setLogType] = useState('Call');
  const [logDesc, setLogDesc] = useState('');
  const [logDate, setLogDate] = useState('');
  const [logSubmitting, setLogSubmitting] = useState(false);

  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskSubmitting, setTaskSubmitting] = useState(false);

  const fetchContact = async () => {
    try {
      const response = await axios.get(`${API_URL}/contacts/${id}`);
      setContact(response.data.contact);
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve contact details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchContact();
  }, [id, user, navigate]);

  const handleDeleteContact = async () => {
    if (!window.confirm(`Are you sure you want to delete ${contact.name}?`)) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/contacts/${id}`);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError('Could not delete contact');
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!logDesc) return;

    setLogSubmitting(true);
    try {
      await axios.post(`${API_URL}/interactions`, {
        type: logType,
        description: logDesc,
        date: logDate || undefined,
        contactId: parseInt(id),
      });
      setLogDesc('');
      setLogDate('');
      await fetchContact();
    } catch (err) {
      console.error(err);
      setError('Failed to log interaction');
    } finally {
      setLogSubmitting(false);
    }
  };

  const handleDeleteLog = async (logId) => {
    try {
      await axios.delete(`${API_URL}/interactions/${logId}`);
      await fetchContact();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskDesc) return;

    setTaskSubmitting(true);
    try {
      await axios.post(`${API_URL}/tasks`, {
        description: taskDesc,
        dueDate: taskDueDate || undefined,
        contactId: parseInt(id),
      });
      setTaskDesc('');
      setTaskDueDate('');
      await fetchContact();
    } catch (err) {
      console.error(err);
      setError('Failed to create reminder');
    } finally {
      setTaskSubmitting(false);
    }
  };

  const handleToggleTask = async (taskId, currentStatus) => {
    try {
      await axios.put(`${API_URL}/tasks/${taskId}`, {
        completed: !currentStatus,
      });
      await fetchContact();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/tasks/${taskId}`);
      await fetchContact();
    } catch (err) {
      console.error(err);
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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="container" style={{ padding: '40px 24px', textAlign: 'center' }}>
        <Link to="/" className="btn btn-outline" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div className="alert alert-error">
          <span>{error || 'Contact not found.'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px', animation: 'fadeIn 0.4s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to={`/contacts/edit/${id}`} className="btn btn-outline" style={{ padding: '8px 16px' }}>
            <Edit2 size={14} /> Edit Contact
          </Link>
          <button onClick={handleDeleteContact} className="btn btn-danger" style={{ padding: '8px 16px' }}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="contact-detail-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
            <div className="avatar" style={{ width: '80px', height: '80px', fontSize: '28px', margin: '0 auto 20px' }}>
              {contact.name.substring(0, 2).toUpperCase()}
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>{contact.name}</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
              {contact.relationship && (
                <span className={`badge ${getRelationBadgeClass(contact.relationship)}`}>
                  {contact.relationship}
                </span>
              )}
              <span className={`badge ${getStatusBadgeClass(contact.status)}`}>
                {contact.status}
              </span>
            </div>

            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '24px' }}>
              {contact.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Mail size={16} color="var(--primary)" />
                  <a href={`mailto:${contact.email}`} style={{ fontSize: '15px', color: 'var(--text-secondary)', textDecoration: 'none' }}>{contact.email}</a>
                </div>
              )}
              {contact.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Phone size={16} color="var(--cyan)" />
                  <a href={`tel:${contact.phone}`} style={{ fontSize: '15px', color: 'var(--text-secondary)', textDecoration: 'none' }}>{contact.phone}</a>
                </div>
              )}
              {contact.birthday && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Calendar size={16} color="var(--pink)" />
                  <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
                    Birthday: {new Date(contact.birthday).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Notes</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {contact.notes || 'No notes added yet for this contact.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 className="section-title">
              <Clock size={20} color="var(--primary)" />
              Timeline & Interaction Logs
            </h3>

            <form onSubmit={handleAddLog} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Type</label>
                  <select
                    className="form-input"
                    value={logType}
                    onChange={(e) => setLogType(e.target.value)}
                  >
                    <option value="Call">📞 Call</option>
                    <option value="Coffee">☕ Coffee Catchup</option>
                    <option value="Email">✉️ Email</option>
                    <option value="Text">💬 Text Message</option>
                    <option value="Meeting">🤝 Meeting</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Date (Optional)</label>
                  <input
                    type="date"
                    className="form-input"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="What did you talk about?"
                  value={logDesc}
                  onChange={(e) => setLogDesc(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={logSubmitting}>
                <Plus size={16} /> Log Interaction
              </button>
            </form>

            {contact.interactions?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', padding: '20px 0' }}>
                No interactions logged yet.
              </p>
            ) : (
              <div className="timeline">
                {contact.interactions.map(interaction => (
                  <div key={interaction.id} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="glass-card timeline-content">
                      <div className="timeline-meta">
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                          {interaction.type.toUpperCase()}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {new Date(interaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          <button
                            onClick={() => handleDeleteLog(interaction.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', display: 'inline-flex', padding: 0 }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </span>
                      </div>
                      <p className="timeline-desc">{interaction.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 className="section-title">
              <Award size={20} color="var(--pink)" />
              Reminders & Tasks
            </h3>

            <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ margin: 0, flexGrow: 1 }}>
                <label className="form-label">Task Description</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Wish birthday, send follow up email..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={{ height: '46px' }} disabled={taskSubmitting}>
                Add
              </button>
            </form>

            {contact.tasks?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', padding: '20px 0' }}>
                No reminders configured for this contact.
              </p>
            ) : (
              <div>
                {contact.tasks.map(task => (
                  <div key={task.id} className="task-item">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleTask(task.id, task.completed)}
                    />
                    <div className={`task-text ${task.completed ? 'completed' : ''}`}>
                      {task.description}
                    </div>
                    {task.dueDate && (
                      <span style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 600, marginRight: '8px' }}>
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactDetails;
