import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { FolderKanban, FileText, Users, TrendingUp, AlertTriangle, Plus, ArrowRight } from 'lucide-react'

const CURRENCY_SYMBOLS = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'CA$' }

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="bg-charcoal text-cream px-3 py-2 text-xs font-mono border-2 border-rust">
      <p>{label}</p>
      <p className="text-rust font-bold">${payload[0]?.value?.toLocaleString()}</p>
    </div>
  )
  return null
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).finally(() => setLoading(false))
  }, [])

  const sym = CURRENCY_SYMBOLS[user?.currency] || '$'
  const firstName = user?.name?.split(' ')[0]

  const statCards = stats ? [
    { label: 'Total Earned', value: `${sym}${stats.total_earned?.toLocaleString()}`, icon: TrendingUp, color: 'border-l-sage bg-sage/5', iconColor: 'text-sage' },
    { label: 'Pending Payment', value: `${sym}${stats.pending_amount?.toLocaleString()}`, icon: FileText, color: 'border-l-gold bg-gold/5', iconColor: 'text-gold' },
    { label: 'Active Projects', value: stats.active_projects, icon: FolderKanban, color: 'border-l-charcoal bg-charcoal/3', iconColor: 'text-charcoal' },
    { label: 'Total Clients', value: stats.total_clients, icon: Users, color: 'border-l-rust bg-rust/5', iconColor: 'text-rust' },
  ] : []

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-heading font-extrabold text-4xl text-charcoal leading-none">
            Hey, {firstName} <span className="text-rust">↗</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <Link to="/projects" className="btn-secondary px-4 py-2 text-sm flex items-center gap-1.5">
            <Plus size={14} /> Project
          </Link>
          <Link to="/invoices" className="btn-rust px-4 py-2 text-sm flex items-center gap-1.5 text-white">
            <Plus size={14} /> Invoice
          </Link>
        </div>
      </div>

      {/* Alert banner */}
      {stats?.overdue_count > 0 && (
        <div className="mb-6 px-4 py-3 bg-rust text-cream flex items-center gap-3 border-2 border-charcoal animate-fade-up">
          <AlertTriangle size={16} className="flex-shrink-0" />
          <p className="text-sm font-heading font-semibold">
            {stats.overdue_count} invoice{stats.overdue_count > 1 ? 's are' : ' is'} overdue. Follow up now.
          </p>
          <Link to="/invoices" className="ml-auto text-xs font-mono underline">View →</Link>
        </div>
      )}

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-charcoal/5 border-2 border-charcoal/10 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color, iconColor }) => (
            <div key={label} className={`bg-white border-2 border-charcoal border-l-4 ${color} p-4 shadow-brutal card-brutal`}>
              <Icon size={16} className={`${iconColor} mb-3`} />
              <p className="stat-num text-2xl text-charcoal">{value}</p>
              <p className="text-xs font-mono text-charcoal/50 mt-1 uppercase tracking-wide">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Earnings chart */}
        {stats?.monthly_earnings?.length > 0 && (
          <div className="lg:col-span-2 bg-white border-2 border-charcoal shadow-brutal p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading font-bold text-charcoal text-lg">Monthly Earnings</h2>
              <span className="font-mono text-xs text-charcoal/40 uppercase">Last 6 months</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.monthly_earnings} barSize={24}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono', fill: 'rgba(28,28,30,0.5)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono', fill: 'rgba(28,28,30,0.4)' }} axisLine={false} tickLine={false} width={45} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200,75,49,0.06)' }} />
                <Bar dataKey="amount" radius={0}>
                  {stats.monthly_earnings.map((_, i) => (
                    <Cell key={i} fill={i === stats.monthly_earnings.length - 1 ? '#C84B31' : '#1C1C1E'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Quick stats */}
        <div className="space-y-3">
          <div className="bg-charcoal text-cream border-2 border-charcoal p-5 shadow-brutal-rust">
            <p className="font-mono text-xs text-cream/40 uppercase tracking-widest mb-2">Total Invoices</p>
            <p className="stat-num text-4xl">{stats?.total_invoices || 0}</p>
            <Link to="/invoices" className="mt-3 flex items-center gap-1.5 text-xs text-rust font-mono hover:gap-2.5 transition-all">
              Manage <ArrowRight size={12} />
            </Link>
          </div>

          <div className="bg-white border-2 border-charcoal p-5 shadow-brutal">
            <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-2">Projects</p>
            <div className="flex justify-between text-sm">
              <div>
                <p className="stat-num text-2xl text-charcoal">{stats?.total_projects || 0}</p>
                <p className="text-xs text-charcoal/40 font-mono">Total</p>
              </div>
              <div className="text-right">
                <p className="stat-num text-2xl text-sage">{stats?.active_projects || 0}</p>
                <p className="text-xs text-charcoal/40 font-mono">Active</p>
              </div>
            </div>
            <Link to="/projects" className="mt-3 flex items-center gap-1.5 text-xs text-charcoal/50 font-mono hover:text-charcoal transition-colors">
              View all <ArrowRight size={12} />
            </Link>
          </div>

          <Link to="/clients" className="block bg-white border-2 border-charcoal p-4 shadow-brutal hover:shadow-brutal-rust transition-all group">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest">Clients</p>
                <p className="stat-num text-2xl text-charcoal mt-1">{stats?.total_clients || 0}</p>
              </div>
              <Users size={24} className="text-charcoal/20 group-hover:text-rust transition-colors" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
