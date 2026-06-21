import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useApi } from '../utils/api';

const PIPELINE_COLORS = ['#7864ff', '#00e5a0', '#ffb347', '#ff5264', '#40a0ff', '#c084fc'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    api.get('/dashboard/stats').then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: 40 }}>
      <div style={{ height: 32, width: 200, borderRadius: 8, marginBottom: 32 }} className="shimmer" />
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[...Array(4)].map((_, i) => <div key={i} style={{ height: 100, borderRadius: 12 }} className="shimmer" />)}
      </div>
    </div>
  );

  const { summary, pipeline, topJobs, topCandidates, monthlyTrend, sourceBreakdown } = stats || {};
  const pipelineData = pipeline ? Object.entries(pipeline).map(([name, value]) => ({ name, value })) : [];
  const sourceData = sourceBreakdown ? Object.entries(sourceBreakdown).map(([name, value]) => ({ name, value })) : [];

  const KPI = ({ label, value, sub, accent }) => (
    <div className="card" style={{ borderColor: accent ? `${accent}33` : 'var(--border)' }}>
      <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--mono)', color: accent || 'var(--text-primary)', letterSpacing: -1 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );

  return (
    <div style={{ padding: 40 }} className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5, marginBottom: 4 }}>Dashboard <span style={{ color: 'var(--accent)' }}>RRHH</span></h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Vista general del proceso de reclutamiento</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <KPI label="Puestos Activos" value={summary?.totalJobs} sub="En convocatoria" accent="#7864ff" />
        <KPI label="Candidatos" value={summary?.totalCandidates} sub="En base de datos" accent="#00e5a0" />
        <KPI label="Aplicaciones" value={summary?.totalApplications} sub="Este mes" accent="#ffb347" />
        <KPI label="Tiempo Promedio" value={`${summary?.timeToHire}d`} sub="Time to hire" accent="#40a0ff" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>Aplicaciones Mensuales</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend}>
              <XAxis dataKey="month" tick={{ fill: '#555577', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555577', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Bar dataKey="applications" fill="#7864ff" radius={[4, 4, 0, 0]} name="Aplicaciones" />
              <Bar dataKey="hired" fill="#00e5a0" radius={[4, 4, 0, 0]} name="Contratados" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: 0.5 }}>Pipeline por Estado</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pipelineData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" nameKey="name">
                {pipelineData.map((_, i) => <Cell key={i} fill={PIPELINE_COLORS[i % PIPELINE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {pipelineData.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: PIPELINE_COLORS[i % PIPELINE_COLORS.length] }} />
                <span style={{ color: 'var(--text-secondary)' }}>{d.name}: <strong style={{ color: 'var(--text-primary)' }}>{d.value}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 0.5 }}>Top Puestos por Aplicaciones</h3>
          {topJobs?.map((job, i) => (
            <div key={job.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < topJobs.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span style={{ fontSize: 18, fontFamily: 'var(--mono)', color: 'var(--text-muted)', width: 20 }}>{i + 1}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{job.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{job.company}</div>
              </div>
              <span className="badge badge-purple">{job.applicants} apps</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 0.5 }}>Top Candidatos IA</h3>
          {topCandidates?.map((c, i) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < topCandidates.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                {c.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.title}</div>
              </div>
              <div className={`score-ring ${c.aiScore >= 85 ? 'score-high' : c.aiScore >= 70 ? 'score-mid' : 'score-low'}`} style={{ width: 42, height: 42, fontSize: 13 }}>
                {c.aiScore}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
