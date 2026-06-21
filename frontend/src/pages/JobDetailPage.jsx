import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApi } from '../utils/api';

const STATUS_FLOW = ['postulado', 'revisión', 'entrevista', 'técnico', 'oferta', 'contratado', 'descartado'];
const STATUS_COLORS = { postulado: '#7864ff', 'revisión': '#40a0ff', entrevista: '#ffb347', técnico: '#c084fc', oferta: '#00e5a0', contratado: '#00c97a', descartado: '#ff5264' };

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ranking, setRanking] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);
  const api = useApi();

  const load = () => {
    api.get(`/jobs/${id}`).then(setJob).catch(() => navigate('/jobs')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const loadRanking = async () => {
    setRankLoading(true);
    try {
      const data = await api.post('/ai/rank-candidates', { jobId: id });
      setRanking(data.ranking);
    } catch (err) { alert(err.message); }
    finally { setRankLoading(false); }
  };

  const updateStatus = async (appId, status) => {
    await api.put(`/applications/${appId}/status`, { status });
    load();
  };

  if (loading) return <div style={{ padding: 40 }}><div style={{ height: 200, borderRadius: 12 }} className="shimmer" /></div>;
  if (!job) return null;

  return (
    <div style={{ padding: 40 }} className="fade-in">
      <button onClick={() => navigate('/jobs')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, marginBottom: 24, fontFamily: 'var(--font)' }}>
        ← Volver a Puestos
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{job.title}</h1>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>🏢 {job.company}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📍 {job.location}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>🕐 {job.modality}</span>
                  <span style={{ fontSize: 13, color: 'var(--accent-3)', fontWeight: 600 }}>S/ {job.salary?.min?.toLocaleString()} – {job.salary?.max?.toLocaleString()}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{job.applicants}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>aplicantes</div>
              </div>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{job.description}</p>
            <div className="divider" />
            <div className="grid-2">
              <div>
                <label className="label">Requisitos</label>
                {job.requirements?.map((r, i) => <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '3px 0' }}>• {r}</div>)}
              </div>
              <div>
                <label className="label">Beneficios</label>
                {job.benefits?.map((b, i) => <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '3px 0' }}>✓ {b}</div>)}
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Aplicaciones ({job.applications?.length || 0})</h3>
              <button className="btn btn-secondary btn-sm" onClick={loadRanking} disabled={rankLoading}>
                {rankLoading ? '...' : '🏆 Ranking IA'}
              </button>
            </div>

            {job.applications?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Sin aplicaciones aún</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {job.applications?.map(app => {
                  const rankPos = ranking?.findIndex(r => r.applicationId === app.id);
                  return (
                    <div key={app.id} style={{ padding: 14, background: 'var(--bg-elevated)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                      {rankPos >= 0 && <span style={{ fontSize: 13, width: 24, textAlign: 'center', color: rankPos === 0 ? '#ffb347' : 'var(--text-muted)' }}>{rankPos === 0 ? '🥇' : rankPos === 1 ? '🥈' : `#${rankPos + 1}`}</span>}
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>
                        {app.candidate?.name?.charAt(0)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{app.candidate?.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.candidate?.title} · {app.candidate?.experience} años</div>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--mono)', color: app.aiScore >= 85 ? '#00e5a0' : app.aiScore >= 70 ? '#ffb347' : '#ff5264' }}>{app.aiScore}</div>
                      <select value={app.status} onChange={e => updateStatus(app.id, e.target.value)}
                        style={{ padding: '5px 10px', borderRadius: 8, border: `1px solid ${STATUS_COLORS[app.status] || 'var(--border)'}`, background: 'var(--bg)', color: STATUS_COLORS[app.status] || 'var(--text-secondary)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font)' }}>
                        {STATUS_FLOW.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <label className="label">Skills requeridas</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {job.skills?.map(s => <span key={s} className="tag">{s}</span>)}
            </div>
          </div>
          <div className="card">
            <label className="label">Información</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {[['Departamento', job.department], ['Tipo', job.type], ['Estado', job.status], ['Vistas', job.views]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
