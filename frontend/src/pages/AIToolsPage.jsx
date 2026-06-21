import { useState, useEffect, useRef } from 'react';
import { useApi } from '../utils/api';

export default function AIToolsPage() {
  const [tab, setTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: '¡Hola! Soy TalentIA, tu asistente de RRHH para el mercado peruano 🇵🇪. Puedo ayudarte con:\n• Análisis de candidatos\n• Tendencias salariales en Lima\n• Estrategias de reclutamiento\n• Legislación laboral peruana\n\n¿En qué te puedo ayudar hoy?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatRef = useRef(null);

  const [jdForm, setJdForm] = useState({ role: '', company: '', sector: 'Tecnología', experience: '3', skills: '', modality: 'Híbrido' });
  const [jdResult, setJdResult] = useState(null);
  const [jdLoading, setJdLoading] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [ranking, setRanking] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);

  const api = useApi();

  useEffect(() => { api.get('/jobs').then(d => setJobs(d.jobs)); }, []);
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages]);

  const sendChat = async (e) => {
    e?.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);
    try {
      const data = await api.post('/ai/chat', { message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', text: data.response + (data.mock ? '\n\n_[Modo demo — configura ANTHROPIC_API_KEY para IA real]_' : '') }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error al conectar con la IA. Verifica la configuración del servidor.' }]);
    } finally { setChatLoading(false); }
  };

  const generateJD = async (e) => {
    e.preventDefault();
    setJdLoading(true);
    try {
      const data = await api.post('/ai/generate-jd', jdForm);
      setJdResult(data.generated);
    } catch (err) { alert(err.message); }
    finally { setJdLoading(false); }
  };

  const rankCandidates = async () => {
    if (!selectedJob) return;
    setRankLoading(true);
    try {
      const data = await api.post('/ai/rank-candidates', { jobId: selectedJob });
      setRanking(data);
    } catch (err) { alert(err.message); }
    finally { setRankLoading(false); }
  };

  const TABS = [
    { id: 'chat', label: '🤖 Chat IA', desc: 'Asistente RRHH' },
    { id: 'jd', label: '📝 Generar JD', desc: 'Job Description' },
    { id: 'rank', label: '🏆 Ranking IA', desc: 'Clasificar candidatos' }
  ];

  const recColors = { 'TOP': '#00e5a0', 'RECOMENDADO': '#7864ff', 'CONSIDERAR': '#ffb347' };

  return (
    <div style={{ padding: 40 }} className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Herramientas <span style={{ color: 'var(--accent)' }}>IA</span></h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Potencia tu proceso de reclutamiento con Inteligencia Artificial</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '10px 20px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              background: tab === t.id ? 'var(--accent)' : 'var(--bg-card)',
              color: tab === t.id ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${tab === t.id ? 'var(--accent)' : 'var(--border)'}`
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'chat' && (
        <div className="card" style={{ maxWidth: 720, height: 560, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '0 0 16px', borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>TalentIA</div>
                <div style={{ fontSize: 12, color: '#00e5a0' }}>● Activo — Especialista RRHH Perú</div>
              </div>
            </div>
          </div>

          <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%', padding: '10px 14px', borderRadius: 12, fontSize: 13, lineHeight: 1.6,
                  background: m.role === 'user' ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: m.role === 'user' ? '#fff' : 'var(--text-primary)',
                  borderBottomRightRadius: m.role === 'user' ? 4 : 12,
                  borderBottomLeftRadius: m.role === 'assistant' ? 4 : 12,
                  whiteSpace: 'pre-wrap'
                }}>
                  {m.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
                <span className="shimmer" style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block' }} /> Analizando...
              </div>
            )}
          </div>

          <form onSubmit={sendChat} style={{ display: 'flex', gap: 10, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <input className="input" style={{ flex: 1 }} value={chatInput} onChange={e => setChatInput(e.target.value)}
              placeholder="Pregunta sobre salarios, candidatos, legislación laboral..." />
            <button type="submit" className="btn btn-primary" disabled={chatLoading || !chatInput.trim()}>Enviar</button>
          </form>

          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {['¿Salarios tech en Lima 2024?', '¿Cómo evaluar soft skills?', '¿CTS en Perú cómo se calcula?'].map(q => (
              <button key={q} onClick={() => { setChatInput(q); }}
                style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font)' }}>
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'jd' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 900 }}>
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Parámetros del puesto</h3>
            <form onSubmit={generateJD} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label className="label">Nombre del puesto</label><input className="input" value={jdForm.role} onChange={e => setJdForm(p => ({ ...p, role: e.target.value }))} required placeholder="Backend Developer Senior" /></div>
              <div><label className="label">Empresa</label><input className="input" value={jdForm.company} onChange={e => setJdForm(p => ({ ...p, company: e.target.value }))} required placeholder="BCP, Yape, Rappi..." /></div>
              <div className="grid-2">
                <div><label className="label">Sector</label>
                  <select className="input" value={jdForm.sector} onChange={e => setJdForm(p => ({ ...p, sector: e.target.value }))}>
                    {['Tecnología', 'Fintech', 'Retail', 'Banca', 'Salud', 'Educación', 'Logística'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="label">Años exp.</label><input className="input" value={jdForm.experience} onChange={e => setJdForm(p => ({ ...p, experience: e.target.value }))} placeholder="3+" /></div>
              </div>
              <div><label className="label">Skills clave</label><input className="input" value={jdForm.skills} onChange={e => setJdForm(p => ({ ...p, skills: e.target.value }))} placeholder="Node.js, PostgreSQL, AWS..." /></div>
              <div><label className="label">Modalidad</label>
                <select className="input" value={jdForm.modality} onChange={e => setJdForm(p => ({ ...p, modality: e.target.value }))}>
                  {['Presencial', 'Remoto', 'Híbrido'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={jdLoading} style={{ justifyContent: 'center' }}>
                {jdLoading ? '🤖 Generando...' : '✨ Generar Job Description'}
              </button>
            </form>
          </div>

          {jdResult && (
            <div className="card" style={{ borderColor: 'rgba(120,100,255,0.3)' }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent)', marginBottom: 16 }}>{jdResult.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.7 }}>{jdResult.description}</p>
              <div className="divider" />
              {[['Requisitos', jdResult.requirements, '✓'], ['Responsabilidades', jdResult.responsibilities, '→'], ['Beneficios', jdResult.benefits, '🎁']].map(([label, items, icon]) => items?.length > 0 && (
                <div key={label} style={{ marginBottom: 14 }}>
                  <label className="label">{label}</label>
                  {items.map((item, i) => <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '3px 0' }}><span style={{ color: 'var(--accent)', marginRight: 6 }}>{icon}</span>{item}</div>)}
                </div>
              ))}
              {jdResult.salary_range && (
                <div style={{ padding: '10px 14px', background: 'rgba(0,229,160,0.1)', borderRadius: 8, fontSize: 13, color: '#00e5a0', fontWeight: 600 }}>
                  💰 Rango sugerido: S/ {jdResult.salary_range.min?.toLocaleString()} – S/ {jdResult.salary_range.max?.toLocaleString()} /mes
                </div>
              )}
            </div>
          )}
          {!jdResult && <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14, flexDirection: 'column', gap: 12 }}><span style={{ fontSize: 40 }}>📝</span>La descripción generada aparecerá aquí</div>}
        </div>
      )}

      {tab === 'rank' && (
        <div style={{ maxWidth: 720 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Ranking de Candidatos por Puesto</h3>
            <div style={{ display: 'flex', gap: 12 }}>
              <select className="input" style={{ flex: 1 }} value={selectedJob} onChange={e => setSelectedJob(e.target.value)}>
                <option value="">Selecciona un puesto...</option>
                {jobs.map(j => <option key={j.id} value={j.id}>{j.title} — {j.company}</option>)}
              </select>
              <button className="btn btn-primary" onClick={rankCandidates} disabled={!selectedJob || rankLoading}>
                {rankLoading ? 'Procesando...' : '🏆 Rankear IA'}
              </button>
            </div>
          </div>

          {ranking && (
            <div className="fade-in">
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>
                {ranking.total} candidatos rankeados para <strong style={{ color: 'var(--text-primary)' }}>{ranking.jobTitle}</strong>
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {ranking.ranking.map((c, i) => (
                  <div key={c.candidateId} className="card" style={{ borderColor: i === 0 ? '#ffb34750' : 'var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: i === 0 ? '#ffb347' : i === 1 ? '#8888aa' : i === 2 ? '#cd7f32' : 'var(--text-muted)', width: 28, textAlign: 'center' }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </div>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700 }}>
                        {c.name.charAt(0)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.title} · {c.experience} años</div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: 11 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Skills: <strong style={{ color: '#7864ff' }}>{c.skillMatch}%</strong></span>
                          <span style={{ color: 'var(--text-muted)' }}>Exp: <strong style={{ color: '#40a0ff' }}>{c.expMatch}%</strong></span>
                          <span style={{ color: 'var(--text-muted)' }}>Salario: <strong style={{ color: '#00e5a0' }}>{c.salaryMatch}%</strong></span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--mono)', color: recColors[c.recommendation] || '#7864ff' }}>{c.compositeScore}</div>
                        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: `${recColors[c.recommendation]}20`, color: recColors[c.recommendation], fontWeight: 700 }}>{c.recommendation}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
