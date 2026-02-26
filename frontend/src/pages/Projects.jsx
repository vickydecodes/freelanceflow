import { useState, useEffect } from 'react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { Plus, Trash2, Edit3, X, Save, Calendar, Clock, Tag } from 'lucide-react'

const STATUSES = ['active', 'completed', 'paused', 'cancelled']
const STATUS_COLORS = { active: 'badge-active', completed: 'badge-completed', paused: 'badge-paused', cancelled: 'badge-cancelled' }
const CURRENCY_SYM = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'CA$' }

const EMPTY_FORM = { title: '', description: '', client_id: '', status: 'active', budget: '', budget_type: 'fixed', hours_logged: 0, deadline: '', tags: '' }

export default function Projects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [clients, setClients] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(false)
  const sym = CURRENCY_SYM[user?.currency] || '$'

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data))
    api.get('/clients').then(r => setClients(r.data))
  }, [])

  const openCreate = () => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true) }
  const openEdit = (p) => {
    setForm({
      title: p.title, description: p.description, client_id: p.client_id || '',
      status: p.status, budget: p.budget, budget_type: p.budget_type,
      hours_logged: p.hours_logged, deadline: p.deadline || '', tags: p.tags
    })
    setEditingId(p.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form, budget: parseFloat(form.budget) || 0, hours_logged: parseFloat(form.hours_logged) || 0, client_id: form.client_id ? parseInt(form.client_id) : null, deadline: form.deadline || null }
      if (editingId) {
        const res = await api.put(`/projects/${editingId}`, payload)
        setProjects(prev => prev.map(p => p.id === editingId ? res.data : p))
      } else {
        const res = await api.post('/projects', payload)
        setProjects(prev => [res.data, ...prev])
      }
      setShowForm(false)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this project?')) return
    await api.delete(`/projects/${id}`)
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter)
  const getClientName = (id) => clients.find(c => c.id === id)?.name || '—'

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-1">Work</p>
          <h1 className="font-heading font-extrabold text-4xl text-charcoal">Projects</h1>
        </div>
        <button onClick={openCreate} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
          <Plus size={15} /> New Project
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wide border-2 transition-all ${
              filter === s ? 'bg-charcoal text-cream border-charcoal' : 'border-charcoal/20 text-charcoal/50 hover:border-charcoal/50'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {/* Project form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-charcoal/50 z-50 flex items-center justify-center p-4">
          <div className="bg-cream border-2 border-charcoal shadow-brutal-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-charcoal bg-charcoal text-cream">
              <h2 className="font-heading font-bold text-lg">{editingId ? 'Edit Project' : 'New Project'}</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-cream/60 hover:text-cream" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Project Title *</label>
                <input required placeholder="e.g. E-commerce Website Redesign" value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Description</label>
                <textarea placeholder="Project scope and details..." value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
                  className="input-brutal w-full px-4 py-3 text-sm resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Client</label>
                  <select value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm appearance-none cursor-pointer">
                    <option value="">No client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm appearance-none cursor-pointer">
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Budget ({sym})</label>
                  <input type="number" min="0" step="0.01" placeholder="0.00" value={form.budget}
                    onChange={e => setForm({ ...form, budget: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Type</label>
                  <select value={form.budget_type} onChange={e => setForm({ ...form, budget_type: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm appearance-none cursor-pointer">
                    <option value="fixed">Fixed</option>
                    <option value="hourly">Hourly</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Hours Logged</label>
                  <input type="number" min="0" step="0.5" value={form.hours_logged}
                    onChange={e => setForm({ ...form, hours_logged: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Deadline</label>
                  <input type="date" value={form.deadline}
                    onChange={e => setForm({ ...form, deadline: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Tags (comma-separated)</label>
                <input placeholder="react, mobile, urgent" value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading ? <div className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Save</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Projects grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-charcoal/20">
          <p className="font-heading font-bold text-2xl text-charcoal/20 mb-2">No projects yet</p>
          <button onClick={openCreate} className="text-sm text-rust font-mono hover:underline">+ Create your first project</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(project => (
            <div key={project.id} className="card-brutal bg-white p-5 flex flex-col group">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className={`badge ${STATUS_COLORS[project.status]}`}>{project.status}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(project)} className="p-1 text-charcoal/40 hover:text-charcoal"><Edit3 size={14} /></button>
                  <button onClick={() => handleDelete(project.id)} className="p-1 text-charcoal/40 hover:text-rust"><Trash2 size={14} /></button>
                </div>
              </div>

              <h3 className="font-heading font-bold text-charcoal text-base leading-tight mb-1">{project.title}</h3>
              {project.client_id && <p className="text-xs text-charcoal/40 font-mono mb-2">@ {getClientName(project.client_id)}</p>}
              {project.description && <p className="text-xs text-charcoal/60 line-clamp-2 mb-4">{project.description}</p>}

              <div className="mt-auto space-y-1.5 pt-3 border-t border-charcoal/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-charcoal/40 font-mono">Budget</span>
                  <span className="font-heading font-bold text-charcoal">{sym}{project.budget?.toLocaleString()} <span className="text-charcoal/30 font-mono font-normal">({project.budget_type})</span></span>
                </div>
                {project.hours_logged > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-charcoal/50">
                    <Clock size={11} /> <span className="font-mono">{project.hours_logged}h logged</span>
                  </div>
                )}
                {project.deadline && (
                  <div className="flex items-center gap-1.5 text-xs text-charcoal/50">
                    <Calendar size={11} /> <span className="font-mono">{new Date(project.deadline).toLocaleDateString()}</span>
                  </div>
                )}
                {project.tags && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {project.tags.split(',').filter(Boolean).map(tag => (
                      <span key={tag} className="text-xs font-mono px-1.5 py-0.5 bg-charcoal/5 text-charcoal/50">{tag.trim()}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
