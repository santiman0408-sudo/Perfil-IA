import { useState, useEffect } from 'react';
import { useApi } from '../utils/api';

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', location: '', title: '', experience: '', education: '', skills: '', summary: '', salary_expectation: '', cvText: '' });
  const api = useApi();

  const load = () => {
    setLoading(true);
    api.get(`/candidates${search ? `?search=${search}` : ''}`).then(d => setCandidates(d.candidates)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const analyzeCV = async (candidateId) => {
    setAnalyzing(true);
    try {
      const result = await api.post('/ai/analyze-cv', { candidateId });
      setSelected(prev => prev ? { ...prev, aiAnalysis: result.analysis, aiScore: result.analysis.score } : prev);
      load();
    } catch (err) { alert(err.message); }
    finally { setAnalyzing(false); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/candidates', { ...form, skills: form.skills.split(',').map(s => s.trim()), experience: parseInt(form.experience) || 0, salary_expectation: parseInt(form.salary_expectation) || 0 });
      setShowAdd(false);
      load();
    } catch (err) { alert(err.message); }
  };

  const scoreClass = (s) => s >= 85 ? 'score-high' : s >= 70 ? 'score-mid' : 'score-low';
  const recColor = { 'CONTRATAR': '#00e5a0', 'ENTREVISTAR': '#7864ff', 'CONSIDERAR': '#ffb347', 'DESCARTAR': '#ff5264' };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }} className="fade-in">
      <div style={{ width: selected ? '45%' : '100%', padding: 40, overflowY: 'auto', transition: 'width 0.3s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Candidatos <span style={{ color: 'var(--accent)' }}>IA</span></h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{candidates.length} perfiles — ordenados por score IA</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Agregar</button>
        </div>

        <input className="input" style={{ marginBottom: 20, maxWidth: 400 }} placeholder="🔍  Buscar por nombre, título, skills..." value={search} onChange={e => setSearch(e.target.value)} />

        {loading ? <div style={{ height: 200, borderRadius: 12 }} className="shimmer" /> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {candidates.map(c => (
              <div key={c.id} className="card" style={{ cursor: 'pointer', transition: 'all 0.2s', borderColor: selected?.id === c.id ? 'var(--accent)' : 'var(--border)' }}
                onClick={() => setSelected(selected?.id === c.id ? null : c)}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(120,100,255,0.3)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = selected?.id === c.id ? 'var(--accent)' : 'var(--border)'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, flexShrink: 0 }}>
                    {c.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.title} · {c.experience} años exp.</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      {c.skills?.slice(0, 3).map(s => <span key={s} className="tag" style={{ fontSize: 11 }}>{s}</span>)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div className={`score-ring ${scoreClass(c.aiScore)}`}>{c.aiScore}</div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>IA Score</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div style={{ width: '55%', borderLeft: '1px solid var(--border)', padding: 40, overflowY: 'auto', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 }}>
                {selected.name.charAt(0)}
              </div>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>{selected.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{selected.title}</p>
              </div>
            </div>
            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 22 }}>×</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[['📧', selected.email], ['📞', selected.phone], ['📍', selected.location], ['🎓', selected.education],
              ['⏳', `${selected.experience} años exp.`], ['💰', `S/ ${selected.salary_expectation?.toLocaleString()}`]].map(([icon, val]) => val ? (
              <div key={icon} style={{ padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 8, fontSize: 13 }}>
                <span style={{ marginRight: 8 }}>{icon}</span>{val}
              </div>
            ) : null)}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="label">Skills</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {selected.skills?.map(s => <span key={s} className="tag">{s}</span>)}
            </div>
          </div>

          {selected.summary && (
            <div style={{ marginBottom: 20, padding: 14, background: 'var(--bg-elevated)', borderRadius: 10, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {selected.summary}
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }}
            onClick={() => analyzeCV(selected.id)} disabled={analyzing}>
            {analyzing ? '🤖 Analizando con IA...' : '🤖 Analizar CV con IA'}
          </button>

          {selected.aiAnalysis && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[['Skills', selected.aiAnalysis.match_skills], ['Experiencia', selected.aiAnalysis.match_experiencia], ['Salario', selected.aiAnalysis.match_salario]].map(([label, val]) => (
                  <div key={label} style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--bg)', borderRadius: 10 }}>
                    <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--mono)', color: val >= 75 ? '#00e5a0' : val >= 60 ? '#ffb347' : '#ff5264' }}>{val}%</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
                  </div>
                ))}
              </div>

              {selected.aiAnalysis.recomendacion && (
                <div style={{ padding: '12px 16px', borderRadius: 10, background: `${recColor[selected.aiAnalysis.recomendacion]}18`, border: `1px solid ${recColor[selected.aiAnalysis.recomendacion]}33`, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>🎯</span>
                  <div>
                    <div style={{ fontWeight: 700, color: recColor[selected.aiAnalysis.recomendacion], fontSize: 13 }}>Recomendación: {selected.aiAnalysis.recomendacion}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{selected.aiAnalysis.resumen}</div>
                  </div>
                </div>
              )}

              {selected.aiAnalysis.fortalezas?.length > 0 && (
                <div>
                  <label className="label">Fortalezas</label>
                  {selected.aiAnalysis.fortalezas.map((f, i) => (
                    <div key={i} style={{ padding: '6px 12px', fontSize: 13, color: '#00e5a0', display: 'flex', gap: 8 }}>
                      <span>✓</span>{f}
                    </div>
                  ))}
                </div>
              )}

              {selected.aiAnalysis.preguntas_entrevista?.length > 0 && (
                <div>
                  <label className="label">Preguntas sugeridas para entrevista</label>
                  {selected.aiAnalysis.preguntas_entrevista.map((q, i) => (
                    <div key={i} style={{ padding: '8px 12px', fontSize: 13, color: 'var(--text-secondary)', background: 'var(--bg)', borderRadius: 8, marginTop: 6 }}>
                      <span style={{ color: 'var(--accent)', marginRight: 6 }}>Q{i + 1}.</span>{q}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>Agregar Candidato</h2>
              <button onClick={() => setShowAdd(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="grid-2">
                <div><label className="label">Nombre</label><input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="Juan Pérez" /></div>
                <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required /></div>
              </div>
              <div className="grid-2">
                <div><label className="label">Teléfono</label><input className="input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+51 9..." /></div>
                <div><label className="label">Ubicación</label><input className="input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Miraflores, Lima" /></div>
              </div>
              <div className="grid-2">
                <div><label className="label">Título profesional</label><input className="input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required placeholder="Backend Developer" /></div>
                <div><label className="label">Años de experiencia</label><input className="input" type="number" value={form.experience} onChange={e => setForm(p => ({ ...p, experience: e.target.value }))} placeholder="3" /></div>
              </div>
              <div><label className="label">Educación</label><input className="input" value={form.education} onChange={e => setForm(p => ({ ...p, education: e.target.value }))} placeholder="Ing. Sistemas - PUCP" /></div>
              <div><label className="label">Skills (separadas por coma)</label><input className="input" value={form.skills} onChange={e => setForm(p => ({ ...p, skills: e.target.value }))} placeholder="React, Node.js, PostgreSQL" /></div>
              <div><label className="label">Resumen profesional</label><textarea className="input" rows={2} value={form.summary} onChange={e => setForm(p => ({ ...p, summary: e.target.value }))} /></div>
              <div><label className="label">Expectativa salarial (PEN)</label><input className="input" type="number" value={form.salary_expectation} onChange={e => setForm(p => ({ ...p, salary_expectation: e.target.value }))} placeholder="6000" /></div>
              <div><label className="label">Texto del CV (para análisis IA)</label><textarea className="input" rows={3} value={form.cvText} onChange={e => setForm(p => ({ ...p, cvText: e.target.value }))} placeholder="Pega aquí el contenido del CV..." /></div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Agregar Candidato</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
