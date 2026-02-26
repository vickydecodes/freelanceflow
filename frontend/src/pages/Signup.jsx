import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'

const PROFESSIONS = ['Web Developer', 'UI/UX Designer', 'Graphic Designer', 'Copywriter', 'SEO Specialist', 'Video Editor', 'Photographer', 'Consultant', 'Data Analyst', 'Other']
const CURRENCIES = [{ value: 'USD', label: '$ USD' }, { value: 'EUR', label: '€ EUR' }, { value: 'GBP', label: '£ GBP' }, { value: 'INR', label: '₹ INR' }, { value: 'CAD', label: 'CA$ CAD' }]

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', profession: 'Web Developer', hourly_rate: 50, currency: 'USD' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 2-step signup

  const handleNext = (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError("Passwords don't match"); return }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return }
    setError('')
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signup({ name: form.name, email: form.email, password: form.password, profession: form.profession, hourly_rate: parseFloat(form.hourly_rate), currency: form.currency })
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed')
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-charcoal flex items-center justify-center"><Zap size={16} className="text-cream" /></div>
          <span className="font-heading font-bold text-charcoal text-lg">FreelanceFlow</span>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 flex items-center justify-center border-2 border-charcoal font-mono text-xs font-bold transition-colors ${s <= step ? 'bg-charcoal text-cream' : 'bg-transparent text-charcoal/40'}`}>{s}</div>
              <span className={`text-xs font-mono uppercase tracking-wide ${s === step ? 'text-charcoal' : 'text-charcoal/30'}`}>{s === 1 ? 'Account' : 'Profile'}</span>
              {s < 2 && <div className={`w-8 h-0.5 ${step > s ? 'bg-charcoal' : 'bg-charcoal/20'}`} />}
            </div>
          ))}
        </div>

        <div className="mb-6">
          <h1 className="font-heading font-extrabold text-4xl text-charcoal leading-none">
            {step === 1 ? 'Create Account' : 'Your Profile'}
          </h1>
          <p className="text-charcoal/50 text-sm mt-1">{step === 1 ? 'Get started in seconds' : 'Personalize your workspace'}</p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 border-2 border-rust bg-rust/5 text-rust text-sm font-mono">✕ {error}</div>
        )}

        {step === 1 ? (
          <form onSubmit={handleNext} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Full Name</label>
              <input type="text" required placeholder="Alex Johnson" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="input-brutal w-full px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Email</label>
              <input type="email" required placeholder="alex@studio.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-brutal w-full px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required placeholder="Min 6 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-brutal w-full px-4 py-3 pr-12 text-sm" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/40">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Confirm Password</label>
              <input type="password" required placeholder="Repeat password" value={form.confirm}
                onChange={e => setForm({ ...form, confirm: e.target.value })}
                className="input-brutal w-full px-4 py-3 text-sm" />
            </div>
            <button type="submit" className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 mt-2">
              <span>Continue</span><ArrowRight size={15} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Profession</label>
              <select value={form.profession} onChange={e => setForm({ ...form, profession: e.target.value })}
                className="input-brutal w-full px-4 py-3 text-sm appearance-none cursor-pointer">
                {PROFESSIONS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Hourly Rate</label>
                <input type="number" min="0" step="0.5" value={form.hourly_rate}
                  onChange={e => setForm({ ...form, hourly_rate: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Currency</label>
                <select value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}
                  className="input-brutal w-full px-4 py-3 text-sm appearance-none cursor-pointer">
                  {CURRENCIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3.5 text-sm">← Back</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                {loading ? <div className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin" /> : <><span>Launch</span><Zap size={14} /></>}
              </button>
            </div>
          </form>
        )}

        <p className="text-sm text-charcoal/40 text-center mt-6">
          Already a member?{' '}
          <Link to="/login" className="text-rust font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
