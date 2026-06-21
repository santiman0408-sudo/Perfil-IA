import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '', company: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '20px' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,100,255,0.08) 0%, transparent 70%)', top: -200, left: -200 }} />
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,160,0.05) 0%, transparent 70%)', bottom: -100, right: -100 }} />
      </div>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🇵🇪</div>
            <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5 }}>Perfil-IA <span style={{ color: 'var(--accent)' }}>Perú</span></span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Plataforma de Reclutamiento con IA</p>
        </div>

        <div className="card" style={{ border: '1px solid rgba(120,100,255,0.2)' }}>
          <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                style={{ flex: 1, padding: '8px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                  background: mode === m ? 'var(--accent)' : 'transparent',
                  color: mode === m ? '#fff' : 'var(--text-secondary)'
                }}>
                {m === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <>
                <div>
                  <label className="label">Nombre completo</label>
                  <input className="input" placeholder="Juan Pérez García" value={form.name} onChange={set('name')} required />
                </div>
                <div>
                  <label className="label">Empresa</label>
                  <input className="input" placeholder="BCP, Intercorp, Startup..." value={form.company} onChange={set('company')} required />
                </div>
              </>
            )}
            <div>
              <label className="label">Email corporativo</label>
              <input className="input" type="email" placeholder="rrhh@empresa.com.pe" value={form.email} onChange={set('email')} required />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
            </div>

            {error && (
              <div style={{ background: 'rgba(255,82,100,0.1)', border: '1px solid rgba(255,82,100,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', color: 'var(--accent-2)', fontSize: 13 }}>
                {error}
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? 'Cargando...' : mode === 'login' ? 'Ingresar al sistema' : 'Crear cuenta'}
            </button>
          </form>

          {mode === 'login' && (
            <div style={{ marginTop: 20, padding: 14, background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Demo rápida:</p>
              <p style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--text-secondary)' }}>admin@perfilia.pe / Admin123!</p>
              <p style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--text-secondary)' }}>rrhh@bcp.com.pe / Rrhh123!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
