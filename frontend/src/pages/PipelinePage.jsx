import { useState, useEffect } from 'react';
import { useApi } from '../utils/api';

const STAGES = [
  { id: 'postulado', label: 'Postulados', color: '#7864ff', emoji: '📥' },
  { id: 'revisión', label: 'En Revisión', color: '#40a0ff', emoji: '🔍' },
  { id: 'entrevista', label: 'Entrevista', color: '#ffb347', emoji: '🗣️' },
  { id: 'técnico', label: 'Técnico', color: '#c084fc', emoji: '💻' },
  { id: 'oferta', label: 'Oferta', color: '#00e5a0', emoji: '📋' },
  { id: 'contratado', label: 'Contratado', color: '#00c97a', emoji: '🎉' },
];

export default function PipelinePage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const api = useApi();

  const load = () => {
    api.get('/applications').then(d => setApplications(d.applications)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const moveCard = async (appId, newStatus) => {
    setUpdating(appId);
    try {
      await api.put(`/applications/${appId}/status`, { status: newStatus });
      load();
    } catch (err) { alert(err.message); }
    finally { setUpdating(null); }
  };

  const getStageApps = (stageId) => applications.filter(a => a.status === stageId);
  const scoreClass = (s) => s >= 85 ? '#00e5a0' : s >= 70 ? '#ffb347' : '#ff5264';

  if (loading) return (
    <div style={{ padding: 40 }}>
      <div style={{ height: 32, width: 200, borderRadius: 8, marginBottom: 32 }} className="shimmer" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
        {[...Array(6)].map((_, i) => <div key={i} style={{ height: 400, borderRadius: 12 }} className="shimmer" />)}
      </div>
    </div>
  );

  return (
    <div style={{ padding: 40 }} className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>Pipeline <span style={{ color: 'var(--accent)' }}>Kanban</span></h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{applications.length} aplicaciones activas</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, gap: 14, overflowX: 'auto', paddingBottom: 20 }}>
        {STAGES.map(stage => {
          const apps = getStageApps(stage.id);
          return (
            <div key={stage.id} style={{ minWidth: 190 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: `${stage.color}18`, border: `1px solid ${stage.color}30` }}>
                <span>{stage.emoji}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: stage.color, flex: 1 }}>{stage.label}</span>
                <span style={{ fontSize: 11, background: `${stage.color}30`, color: stage.color, padding: '2px 7px', borderRadius: 10, fontWeight: 700 }}>{apps.length}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 200 }}>
                {apps.map(app => (
                  <div key={app.id} className="card" style={{ padding: 14, opacity: updating === app.id ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: stage.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {app.candidate?.name?.charAt(0) || '?'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.candidate?.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.job?.title}</div>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--mono)', color: scoreClass(app.aiScore) }}>{app.aiScore}</div>
                    </div>

                    {app.candidate?.skills?.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                        {app.candidate.skills.slice(0, 2).map(s => (
                          <span key={s} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, background: 'rgba(120,100,255,0.1)', color: '#a898ff' }}>{s}</span>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 4 }}>
                      {STAGES.filter(s => s.id !== stage.id).slice(0, 2).map(nextStage => (
                        <button key={nextStage.id} onClick={() => moveCard(app.id, nextStage.id)}
                          style={{ flex: 1, padding: '5px 6px', borderRadius: 6, border: `1px solid ${nextStage.color}40`, background: 'transparent', color: nextStage.color, fontSize: 10, cursor: 'pointer', fontFamily: 'var(--font)', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.target.style.background = `${nextStage.color}18`}
                          onMouseLeave={e => e.target.style.background = 'transparent'}>
                          → {nextStage.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {apps.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)', fontSize: 12, border: '1px dashed var(--border)', borderRadius: 8 }}>
                    Sin candidatos
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
