import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Left - decorative panel */}
      <div className="hidden lg:flex lg:w-2/5 bg-charcoal flex-col justify-between p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 stripe-accent opacity-30" />
        <div className="absolute bottom-0 right-0 w-64 h-64 border-t-4 border-l-4 border-rust opacity-20" />
        <div className="absolute top-20 left-12 w-32 h-32 border-b-4 border-r-4 border-rust/40" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-rust flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-heading font-bold text-cream text-xl">FreelanceFlow</span>
          </div>
          <h2 className="font-heading font-extrabold text-cream text-5xl leading-none mb-6">
            Manage.<br />Invoice.<br /><span className="text-rust">Get paid.</span>
          </h2>
          <p className="text-cream/50 text-sm leading-relaxed max-w-xs">
            The no-nonsense project and invoice manager for freelancers who mean business.
          </p>
        </div>

        <div className="relative z-10 space-y-3">
          {['Track projects & deadlines', 'Generate professional invoices', 'Monitor your earnings'].map(f => (
            <div key={f} className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-rust flex-shrink-0" />
              <span className="text-cream/60 text-sm font-mono">{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right - form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-charcoal flex items-center justify-center"><Zap size={16} className="text-cream" /></div>
            <span className="font-heading font-bold text-charcoal text-lg">FreelanceFlow</span>
          </div>

          <div className="mb-8">
            <p className="font-mono text-xs text-charcoal/40 uppercase tracking-widest mb-2">Welcome back</p>
            <h1 className="font-heading font-extrabold text-4xl text-charcoal leading-none">Sign In</h1>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 border-2 border-rust bg-rust/5 text-rust text-sm font-mono">
              ✕ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Email Address</label>
              <input
                type="email" required placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-brutal w-full px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-charcoal/60 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} required placeholder="••••••••"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-brutal w-full px-4 py-3 pr-12 text-sm"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-2">
              {loading
                ? <div className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin" />
                : <><span>Sign In</span><ArrowRight size={15} /></>
              }
            </button>
          </form>

          <div className="mt-6 pt-6 border-t-2 border-charcoal/10">
            <p className="text-sm text-charcoal/50 text-center">
              No account?{' '}
              <Link to="/signup" className="text-rust font-semibold hover:underline">Create one free →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
