import { useState, useEffect } from 'react'
import api from '../utils/api'
import { Plus, Trash2, X, Save, User, Mail, Phone, Building, MapPin } from 'lucide-react'

const EMPTY = { name: '', email: '', company: '', phone: '', address: '' }

export default function Clients() {
  const [clients, setClients] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => { api.get('/clients').then(r => setClients(r.data)) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/clients', form)
      setClients(prev => [res.data, ...prev])
      setForm(EMPTY)
      setShowForm(false)
    } finally { setLoading(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this client? This will not delete their projects or invoices.')) return
    await api.delete(`/clients/${id}`)
    setClients(prev => prev.filter(c => c.id !== id))
  }

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  const initials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const COLORS = ['bg-rust', 'bg-sage', 'bg-gold', 'bg-charcoal']

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-1">People</p>
          <h1 className="font-heading font-extrabold text-4xl text-charcoal">Clients</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
          <Plus size={15} /> Add Client
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input placeholder="Search by name, company or email..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="input-brutal w-full max-w-sm px-4 py-3 text-sm" />
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-charcoal/50 z-50 flex items-center justify-center p-4">
          <div className="bg-cream border-2 border-charcoal shadow-brutal-lg w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-charcoal bg-charcoal text-cream">
              <h2 className="font-heading font-bold text-lg">Add Client</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-cream/60" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Full Name *</label>
                <input required placeholder="Sarah Mitchell" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Company</label>
                <input placeholder="Mitchell Ventures" value={form.company}
                  onChange={e => setForm({ ...form, company: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Email</label>
                <input type="email" placeholder="sarah@company.com" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Phone</label>
                <input placeholder="+1 555 000 0000" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Address</label>
                <input placeholder="New York, USA" value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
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

      {/* Clients grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-charcoal/20">
          <p className="font-heading font-bold text-2xl text-charcoal/20 mb-2">{search ? 'No matches found' : 'No clients yet'}</p>
          {!search && <button onClick={() => setShowForm(true)} className="text-sm text-rust font-mono hover:underline">+ Add your first client</button>}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client, i) => (
            <div key={client.id} className="card-brutal bg-white p-5 group">
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-11 h-11 ${COLORS[i % COLORS.length]} flex-shrink-0 flex items-center justify-center text-white font-heading font-bold text-sm`}>
                  {initials(client.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-bold text-charcoal truncate">{client.name}</h3>
                  {client.company && <p className="text-xs text-charcoal/50 font-mono truncate">{client.company}</p>}
                </div>
                <button onClick={() => handleDelete(client.id)} className="opacity-0 group-hover:opacity-100 text-charcoal/30 hover:text-rust transition-all">
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="space-y-1.5">
                {client.email && (
                  <div className="flex items-center gap-2 text-xs text-charcoal/60">
                    <Mail size={11} className="flex-shrink-0" /><span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-xs text-charcoal/60">
                    <Phone size={11} className="flex-shrink-0" /><span>{client.phone}</span>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center gap-2 text-xs text-charcoal/60">
                    <MapPin size={11} className="flex-shrink-0" /><span className="truncate">{client.address}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-charcoal/10">
                <p className="text-xs font-mono text-charcoal/30">
                  Added {new Date(client.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
