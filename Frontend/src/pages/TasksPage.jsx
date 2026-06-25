import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { CheckSquare, Plus, Trash2, Calendar, Users, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TasksPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [contactId, setContactId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [filter, setFilter] = useState('pending');

  const fetchTasksAndContacts = async () => {
    try {
      const [tasksRes, contactsRes] = await Promise.all([
        axios.get(`${API_URL}/tasks`),
        axios.get(`${API_URL}/contacts`),
      ]);
      setTasks(tasksRes.data.tasks);
      setContacts(contactsRes.data.contacts);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch tasks/contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchTasksAndContacts();
  }, [user, navigate]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!description) return;

    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/tasks`, {
        description,
        dueDate: dueDate || undefined,
        contactId: contactId ? parseInt(contactId) : undefined,
      });
      setDescription('');
      setDueDate('');
      setContactId('');
      await fetchTasksAndContacts();
    } catch (err) {
      console.error(err);
      setError('Failed to create reminder');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleTask = async (id, currentStatus) => {
    try {
      await axios.put(`${API_URL}/tasks/${id}`, {
        completed: !currentStatus,
      });
      await fetchTasksAndContacts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      await fetchTasksAndContacts();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px', animation: 'fadeIn 0.4s ease-out' }}>
      <h2 className="section-title" style={{ fontSize: '28px', fontWeight: 800, marginBottom: '28px', background: 'linear-gradient(135deg, var(--primary), var(--pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Task & Reminder Workspace
      </h2>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '32px' }}>
        <div>
          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="var(--primary)" />
              New Reminder
            </h3>

            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Task Description *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Schedule review meeting"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Link Contact (Optional)</label>
                <select
                  className="form-input"
                  value={contactId}
                  onChange={(e) => setContactId(e.target.value)}
                >
                  <option value="">None</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Due Date (Optional)</label>
                <input
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={submitting}>
                Create Reminder
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckSquare size={18} color="var(--pink)" />
                Reminders ({filteredTasks.length})
              </h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '6px 12px', fontSize: '13px' }}
                  onClick={() => setFilter('pending')}
                >
                  Pending
                </button>
                <button
                  className={`btn ${filter === 'completed' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '6px 12px', fontSize: '13px' }}
                  onClick={() => setFilter('completed')}
                >
                  Completed
                </button>
                <button
                  className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '6px 12px', fontSize: '13px' }}
                  onClick={() => setFilter('all')}
                >
                  All
                </button>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', padding: '40px 0' }}>
                No reminders found for this filter.
              </p>
            ) : (
              <div>
                {filteredTasks.map(task => (
                  <div key={task.id} className="task-item">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleTask(task.id, task.completed)}
                    />
                    <div className={`task-text ${task.completed ? 'completed' : ''}`}>
                      {task.description}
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
                      <span style={{ fontSize: '12px', color: 'var(--pink)', fontWeight: 600, marginRight: '8px' }}>
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'inline-flex' }}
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

export default TasksPage;
