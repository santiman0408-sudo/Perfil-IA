const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const STAGES = ['postulado', 'revisión', 'entrevista', 'técnico', 'oferta', 'contratado', 'descartado'];

router.get('/', authMiddleware, (req, res) => {
  const { jobId, candidateId, status } = req.query;
  let apps = [...db.applications];
  if (jobId) apps = apps.filter(a => a.jobId === jobId);
  if (candidateId) apps = apps.filter(a => a.candidateId === candidateId);
  if (status) apps = apps.filter(a => a.status === status);

  const enriched = apps.map(app => ({
    ...app,
    candidate: db.candidates.find(c => c.id === app.candidateId),
    job: db.jobs.find(j => j.id === app.jobId)
  }));
  res.json({ applications: enriched, total: enriched.length });
});

router.post('/', authMiddleware, (req, res) => {
  const { jobId, candidateId, notes } = req.body;
  if (!jobId || !candidateId) return res.status(400).json({ error: 'jobId y candidateId son requeridos' });

  const job = db.jobs.find(j => j.id === jobId);
  const candidate = db.candidates.find(c => c.id === candidateId);
  if (!job) return res.status(404).json({ error: 'Puesto no encontrado' });
  if (!candidate) return res.status(404).json({ error: 'Candidato no encontrado' });

  const exists = db.applications.find(a => a.jobId === jobId && a.candidateId === candidateId);
  if (exists) return res.status(409).json({ error: 'El candidato ya aplicó a este puesto' });

  const jobSkills = job.skills.map(s => s.toLowerCase());
  const candidateSkills = candidate.skills.map(s => s.toLowerCase());
  const matchCount = candidateSkills.filter(s => jobSkills.includes(s)).length;
  const matchScore = jobSkills.length > 0 ? Math.round((matchCount / jobSkills.length) * 100) : 70;
  const aiScore = Math.round((candidate.aiScore * 0.6) + (matchScore * 0.4));

  const newApp = {
    id: uuidv4(), jobId, candidateId,
    status: 'postulado', stage: 'screening',
    appliedAt: new Date(), aiScore,
    notes: notes || '', matchScore
  };
  db.applications.push(newApp);
  job.applicants = (job.applicants || 0) + 1;

  res.status(201).json({ ...newApp, candidate, job });
});

router.put('/:id/status', authMiddleware, (req, res) => {
  const { status, notes } = req.body;
  const idx = db.applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Aplicación no encontrada' });
  if (!STAGES.includes(status)) return res.status(400).json({ error: `Estado debe ser uno de: ${STAGES.join(', ')}` });

  db.applications[idx].status = status;
  if (notes !== undefined) db.applications[idx].notes = notes;
  db.applications[idx].updatedAt = new Date();

  const candidate = db.candidates.find(c => c.id === db.applications[idx].candidateId);
  if (status === 'contratado' && candidate) candidate.status = 'hired';

  res.json(db.applications[idx]);
});

router.delete('/:id', authMiddleware, (req, res) => {
  const idx = db.applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Aplicación no encontrada' });
  db.applications.splice(idx, 1);
  res.json({ message: 'Aplicación eliminada' });
});

module.exports = router;
