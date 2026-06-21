import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../utils/api';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', location: '', type: 'full-time', modality: 'híbrido', description: '', department: 'Tecnología', skills: '', requirements: '', salaryMin: '', salaryMax: '' });
  const [saving, setSaving] = useState(false);
  const api = useApi();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get(`/jobs${search ? `?search=${search}` : ''}`).then(d => setJobs(d.jobs)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/jobs', {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').filter(Boolean),
        salary: { min: parseInt(form.salaryMin) || 0, max: parseInt(form.salaryMax) || 0, currency: 'PEN' }
      });
      setShowModal(false);
      load();
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const statusColors = { active: 'badge-green', paused: 'badge-gold', closed: 'badge-gray' };
  const statusLabels = { active: 'Activo', paused: 'Pausado', closed: 'Cerrado' };

  return (
    <div style={{ padding: 40 }} className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Puestos <span style={{ color: 'var(--accent)' }}>Vacantes</span></h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{jobs.length} puestos disponibles</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Nuevo Puesto</button>
      </div>

      <div style={{ marginBottom: 24 }}>
        <input className="input" placeholder="🔍  Buscar puestos, empresas..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 400 }} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...Array(3)].map((_, i) => <div key={i} style={{ height: 120, borderRadius: 12 }} className="shimmer" />)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {jobs.map(job => (
            <div key={job.id} className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => navigate(`/jobs/${job.id}`)}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(120,100,255,0.3)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{job.title}</h3>
                    <span className={`badge ${statusColors[job.status] || 'badge-gray'}`}>{statusLabels[job.status] || job.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>🏢 {job.company}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📍 {job.location}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>🕐 {job.modality}</span>
                    <span style={{ fontSize: 13, color: 'var(--accent-3)', fontWeight: 600 }}>S/ {job.salary?.min?.toLocaleString()} – {job.salary?.max?.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {job.skills?.slice(0, 4).map(s => <span key={s} className="tag">{s}</span>)}
                  </div>
                </div>
                <div style={{ textAlign: 'right', marginLeft: 20 }}>
                  <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{job.applicants}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>aplicantes</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{job.views} vistas</div>
                </div>
              </div>
            </div>
          ))}
          {jobs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>💼</div>
              <p>No se encontraron puestos</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto', border: '1px solid rgba(120,100,255,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>Nuevo Puesto</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2">
                <div><label className="label">Título del puesto</label><input className="input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required placeholder="Desarrollador Backend Senior" /></div>
                <div><label className="label">Empresa</label><input className="input" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} required placeholder="BCP, Yape..." /></div>
              </div>
              <div className="grid-2">
                <div><label className="label">Ubicación</label><input className="input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Miraflores, Lima" /></div>
                <div><label className="label">Departamento</label><input className="input" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="Tecnología" /></div>
              </div>
              <div className="grid-2">
                <div><label className="label">Tipo</label>
                  <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contrato">Por contrato</option>
                  </select>
                </div>
                <div><label className="label">Modalidad</label>
                  <select className="input" value={form.modality} onChange={e => setForm(p => ({ ...p, modality: e.target.value }))}>
                    <option value="presencial">Presencial</option>
                    <option value="remoto">Remoto</option>
                    <option value="híbrido">Híbrido</option>
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div><label className="label">Salario mínimo (PEN)</label><input className="input" type="number" value={form.salaryMin} onChange={e => setForm(p => ({ ...p, salaryMin: e.target.value }))} placeholder="5000" /></div>
                <div><label className="label">Salario máximo (PEN)</label><input className="input" type="number" value={form.salaryMax} onChange={e => setForm(p => ({ ...p, salaryMax: e.target.value }))} placeholder="9000" /></div>
              </div>
              <div><label className="label">Descripción</label><textarea className="input" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} required placeholder="Descripción del puesto..." /></div>
              <div><label className="label">Skills (separadas por coma)</label><input className="input" value={form.skills} onChange={e => setForm(p => ({ ...p, skills: e.target.value }))} placeholder="Node.js, PostgreSQL, Docker..." /></div>
              <div><label className="label">Requisitos (uno por línea)</label><textarea className="input" rows={3} value={form.requirements} onChange={e => setForm(p => ({ ...p, requirements: e.target.value }))} placeholder="Node.js 3+ años&#10;PostgreSQL&#10;Inglés intermedio" /></div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Publicar Puesto'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
