import { useState, useEffect } from 'react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { Plus, Trash2, X, FileText, CheckCircle, Send, Clock, AlertCircle } from 'lucide-react'

const STATUS_COLORS = { draft: 'badge-draft', sent: 'badge-sent', paid: 'badge-paid', overdue: 'badge-overdue' }
const STATUS_ICONS = { draft: FileText, sent: Send, paid: CheckCircle, overdue: AlertCircle }
const CURRENCY_SYM = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'CA$' }

const EMPTY_LINE = () => ({ description: '', quantity: 1, rate: 0 })

export default function Invoices() {
  const { user } = useAuth()
  const [invoices, setInvoices] = useState([])
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [viewInvoice, setViewInvoice] = useState(null)
  const [form, setForm] = useState({ client_id: '', project_id: '', tax_rate: 0, due_date: '', notes: '' })
  const [lineItems, setLineItems] = useState([EMPTY_LINE()])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(false)
  const sym = CURRENCY_SYM[user?.currency] || '$'

  useEffect(() => {
    api.get('/invoices').then(r => setInvoices(r.data))
    api.get('/clients').then(r => setClients(r.data))
    api.get('/projects').then(r => setProjects(r.data))
  }, [])

  const addLine = () => setLineItems(prev => [...prev, EMPTY_LINE()])
  const removeLine = (i) => setLineItems(prev => prev.filter((_, idx) => idx !== i))
  const updateLine = (i, key, val) => setLineItems(prev => prev.map((item, idx) => idx === i ? { ...item, [key]: val } : item))

  const subtotal = lineItems.reduce((s, l) => s + (parseFloat(l.quantity) || 0) * (parseFloat(l.rate) || 0), 0)
  const taxAmount = subtotal * (parseFloat(form.tax_rate) / 100 || 0)
  const total = subtotal + taxAmount

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.client_id) return
    setLoading(true)
    try {
      const res = await api.post('/invoices', {
        client_id: parseInt(form.client_id),
        project_id: form.project_id ? parseInt(form.project_id) : null,
        line_items: lineItems.map(l => ({ ...l, quantity: parseFloat(l.quantity) || 0, rate: parseFloat(l.rate) || 0 })),
        tax_rate: parseFloat(form.tax_rate) || 0,
        due_date: form.due_date || null,
        notes: form.notes,
      })
      setInvoices(prev => [res.data, ...prev])
      setShowForm(false)
      setForm({ client_id: '', project_id: '', tax_rate: 0, due_date: '', notes: '' })
      setLineItems([EMPTY_LINE()])
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    const res = await api.put(`/invoices/${id}/status`, { status })
    setInvoices(prev => prev.map(inv => inv.id === id ? res.data : inv))
    if (viewInvoice?.id === id) setViewInvoice(res.data)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this invoice?')) return
    await api.delete(`/invoices/${id}`)
    setInvoices(prev => prev.filter(inv => inv.id !== id))
    if (viewInvoice?.id === id) setViewInvoice(null)
  }

  const filtered = filter === 'all' ? invoices : invoices.filter(inv => inv.status === filter)

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-1">Billing</p>
          <h1 className="font-heading font-extrabold text-4xl text-charcoal">Invoices</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-rust px-4 py-2.5 text-sm flex items-center gap-2 text-white">
          <Plus size={15} /> New Invoice
        </button>
      </div>

      {/* Summary bar */}
      {invoices.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total Billed', value: `${sym}${invoices.reduce((s, i) => s + i.total, 0).toFixed(2)}`, color: 'border-t-charcoal' },
            { label: 'Paid', value: `${sym}${invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0).toFixed(2)}`, color: 'border-t-sage' },
            { label: 'Pending', value: `${sym}${invoices.filter(i => i.status === 'sent').reduce((s, i) => s + i.total, 0).toFixed(2)}`, color: 'border-t-gold' },
          ].map(s => (
            <div key={s.label} className={`bg-white border-2 border-charcoal border-t-4 ${s.color} p-3 shadow-brutal`}>
              <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-1">{s.label}</p>
              <p className="font-heading font-bold text-xl text-charcoal">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['all', 'draft', 'sent', 'paid', 'overdue'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wide border-2 transition-all ${filter === s ? 'bg-charcoal text-cream border-charcoal' : 'border-charcoal/20 text-charcoal/50 hover:border-charcoal/50'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Create Invoice Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-charcoal/50 z-50 flex items-center justify-center p-4">
          <div className="bg-cream border-2 border-charcoal shadow-brutal-lg w-full max-w-2xl max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-charcoal bg-charcoal text-cream sticky top-0">
              <h2 className="font-heading font-bold text-lg">Create Invoice</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-cream/60 hover:text-cream" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Client *</label>
                  <select required value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm appearance-none">
                    <option value="">Select client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Project (optional)</label>
                  <select value={form.project_id} onChange={e => setForm({ ...form, project_id: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm appearance-none">
                    <option value="">No project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
              </div>

              {/* Line items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono uppercase tracking-widest text-charcoal/60">Line Items</label>
                  <button type="button" onClick={addLine} className="text-xs text-rust font-mono hover:underline">+ Add line</button>
                </div>
                <div className="border-2 border-charcoal">
                  <div className="grid grid-cols-12 gap-0 bg-charcoal text-cream px-3 py-2">
                    <span className="col-span-6 text-xs font-mono uppercase tracking-wide">Description</span>
                    <span className="col-span-2 text-xs font-mono uppercase tracking-wide text-center">Qty</span>
                    <span className="col-span-3 text-xs font-mono uppercase tracking-wide text-center">Rate</span>
                    <span className="col-span-1" />
                  </div>
                  {lineItems.map((line, i) => (
                    <div key={i} className="grid grid-cols-12 gap-0 border-t border-charcoal/20">
                      <input placeholder="Service description" value={line.description}
                        onChange={e => updateLine(i, 'description', e.target.value)}
                        className="col-span-6 px-3 py-2.5 text-sm bg-white focus:outline-none focus:bg-cream border-r border-charcoal/20" />
                      <input type="number" min="0" step="0.5" value={line.quantity}
                        onChange={e => updateLine(i, 'quantity', e.target.value)}
                        className="col-span-2 px-3 py-2.5 text-sm bg-white text-center focus:outline-none focus:bg-cream border-r border-charcoal/20" />
                      <input type="number" min="0" step="0.01" placeholder="0.00" value={line.rate}
                        onChange={e => updateLine(i, 'rate', e.target.value)}
                        className="col-span-3 px-3 py-2.5 text-sm bg-white text-center focus:outline-none focus:bg-cream border-r border-charcoal/20" />
                      <button type="button" onClick={() => removeLine(i)} className="col-span-1 flex items-center justify-center text-charcoal/30 hover:text-rust bg-white">
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="bg-white border-2 border-charcoal p-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-charcoal/50 font-mono">Subtotal</span><span className="font-heading font-semibold">{sym}{subtotal.toFixed(2)}</span></div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-charcoal/50 font-mono text-xs">Tax (%)</span>
                      <input type="number" min="0" max="100" step="0.1" value={form.tax_rate}
                        onChange={e => setForm({ ...form, tax_rate: e.target.value })}
                        className="w-14 px-2 py-1 border border-charcoal/30 text-xs font-mono text-center focus:outline-none" />
                    </div>
                    <span className="font-heading font-semibold">{sym}{taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t-2 border-charcoal pt-2 mt-2">
                    <span className="font-heading font-bold">TOTAL</span>
                    <span className="font-heading font-extrabold text-rust text-lg">{sym}{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Due Date</label>
                  <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Notes</label>
                  <input placeholder="Payment terms, bank details..." value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    className="input-brutal w-full px-4 py-3 text-sm" />
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                <button type="submit" disabled={loading || !form.client_id}
                  className="btn-rust flex-1 py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50 text-white">
                  {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice detail modal */}
      {viewInvoice && (
        <div className="fixed inset-0 bg-charcoal/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-charcoal shadow-brutal-lg w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-charcoal">
              <div>
                <p className="font-mono text-xs text-charcoal/40">{viewInvoice.invoice_number}</p>
                <h2 className="font-heading font-bold text-xl text-charcoal">{viewInvoice.client_name}</h2>
              </div>
              <button onClick={() => setViewInvoice(null)}><X size={18} className="text-charcoal/40" /></button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <span className={`badge ${STATUS_COLORS[viewInvoice.status]}`}>{viewInvoice.status}</span>
                {viewInvoice.project_name && <span className="text-xs font-mono text-charcoal/40">{viewInvoice.project_name}</span>}
              </div>
              <table className="w-full text-sm mb-4">
                <thead><tr className="border-b-2 border-charcoal">
                  <th className="text-left pb-2 font-mono text-xs text-charcoal/40 uppercase">Description</th>
                  <th className="text-right pb-2 font-mono text-xs text-charcoal/40 uppercase">Qty</th>
                  <th className="text-right pb-2 font-mono text-xs text-charcoal/40 uppercase">Rate</th>
                  <th className="text-right pb-2 font-mono text-xs text-charcoal/40 uppercase">Amount</th>
                </tr></thead>
                <tbody>
                  {viewInvoice.line_items.map((item, i) => (
                    <tr key={i} className="border-b border-charcoal/10">
                      <td className="py-2">{item.description}</td>
                      <td className="py-2 text-right font-mono">{item.quantity}</td>
                      <td className="py-2 text-right font-mono">{sym}{item.rate}</td>
                      <td className="py-2 text-right font-mono font-semibold">{sym}{(item.quantity * item.rate).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="space-y-1 text-sm border-t-2 border-charcoal pt-3">
                <div className="flex justify-between"><span className="text-charcoal/50">Subtotal</span><span className="font-mono">{sym}{viewInvoice.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-charcoal/50">Tax ({viewInvoice.tax_rate}%)</span><span className="font-mono">{sym}{viewInvoice.tax_amount.toFixed(2)}</span></div>
                <div className="flex justify-between font-heading font-bold text-base border-t border-charcoal/20 pt-2 mt-2">
                  <span>TOTAL</span><span className="text-rust">{sym}{viewInvoice.total.toFixed(2)}</span>
                </div>
              </div>
              {viewInvoice.due_date && <p className="text-xs font-mono text-charcoal/40 mt-3">Due: {viewInvoice.due_date}</p>}
              {viewInvoice.notes && <p className="text-xs text-charcoal/50 mt-2 italic">{viewInvoice.notes}</p>}
              {/* Actions */}
              <div className="flex gap-2 mt-5 flex-wrap">
                {viewInvoice.status === 'draft' && <button onClick={() => updateStatus(viewInvoice.id, 'sent')} className="btn-secondary px-4 py-2 text-xs flex items-center gap-1.5"><Send size={12}/> Mark Sent</button>}
                {viewInvoice.status === 'sent' && <button onClick={() => updateStatus(viewInvoice.id, 'paid')} className="btn-rust px-4 py-2 text-xs flex items-center gap-1.5 text-white"><CheckCircle size={12}/> Mark Paid</button>}
                {viewInvoice.status !== 'overdue' && viewInvoice.status !== 'paid' && <button onClick={() => updateStatus(viewInvoice.id, 'overdue')} className="btn-secondary px-4 py-2 text-xs text-rust border-rust"><AlertCircle size={12}/> Mark Overdue</button>}
                <button onClick={() => handleDelete(viewInvoice.id)} className="ml-auto px-4 py-2 text-xs border-2 border-charcoal/20 text-charcoal/40 hover:text-rust hover:border-rust transition-colors"><Trash2 size={12}/></button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-charcoal/20">
          <p className="font-heading font-bold text-2xl text-charcoal/20 mb-2">No invoices</p>
          <button onClick={() => setShowForm(true)} className="text-sm text-rust font-mono hover:underline">+ Create your first invoice</button>
        </div>
      ) : (
        <div className="border-2 border-charcoal bg-white shadow-brutal overflow-hidden">
          <table className="w-full data-table">
            <thead><tr>
              <th>Invoice #</th>
              <th>Client</th>
              <th className="hidden sm:table-cell">Project</th>
              <th>Amount</th>
              <th>Status</th>
              <th className="hidden md:table-cell">Due</th>
              <th />
            </tr></thead>
            <tbody>
              {filtered.map(inv => {
                const StatusIcon = STATUS_ICONS[inv.status]
                return (
                  <tr key={inv.id} onClick={() => setViewInvoice(inv)} className="cursor-pointer">
                    <td><span className="font-mono text-xs text-charcoal/60">{inv.invoice_number}</span></td>
                    <td><span className="font-heading font-semibold text-charcoal">{inv.client_name}</span></td>
                    <td className="hidden sm:table-cell"><span className="text-xs text-charcoal/50">{inv.project_name || '—'}</span></td>
                    <td><span className="font-heading font-bold text-charcoal">{sym}{inv.total.toFixed(2)}</span></td>
                    <td><span className={`badge ${STATUS_COLORS[inv.status]}`}>{inv.status}</span></td>
                    <td className="hidden md:table-cell"><span className="font-mono text-xs text-charcoal/50">{inv.due_date || '—'}</span></td>
                    <td>
                      <button onClick={e => { e.stopPropagation(); handleDelete(inv.id) }} className="text-charcoal/20 hover:text-rust transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
