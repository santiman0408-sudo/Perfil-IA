const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const { status, search, department } = req.query;
  let jobs = [...db.jobs];
  if (status) jobs = jobs.filter(j => j.status === status);
  if (department) jobs = jobs.filter(j => j.department === department);
  if (search) {
    const q = search.toLowerCase();
    jobs = jobs.filter(j => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.description.toLowerCase().includes(q));
  }
  res.json({ jobs, total: jobs.length });
});

router.get('/:id', authMiddleware, (req, res) => {
  const job = db.jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Puesto no encontrado' });

  const applications = db.applications.filter(a => a.jobId === job.id);
  const enriched = applications.map(app => {
    const candidate = db.candidates.find(c => c.id === app.candidateId);
    return { ...app, candidate };
  });
  res.json({ ...job, applications: enriched });
});

router.post('/', authMiddleware, (req, res) => {
  const { title, company, location, type, modality, salary, description, requirements, benefits, department, skills } = req.body;
  if (!title || !company || !location || !description) return res.status(400).json({ error: 'Campos requeridos incompletos' });

  const newJob = {
    id: uuidv4(), title, company, location,
    type: type || 'full-time', modality: modality || 'presencial',
    salary: salary || { min: 0, max: 0, currency: 'PEN' },
    description, requirements: requirements || [], benefits: benefits || [],
    department: department || 'General', skills: skills || [],
    status: 'active', applicants: 0, views: 0,
    publishedAt: new Date(), recruiterId: req.user.id
  };
  db.jobs.push(newJob);
  res.status(201).json(newJob);
});

router.put('/:id', authMiddleware, (req, res) => {
  const idx = db.jobs.findIndex(j => j.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Puesto no encontrado' });
  db.jobs[idx] = { ...db.jobs[idx], ...req.body, id: req.params.id };
  res.json(db.jobs[idx]);
});

router.delete('/:id', authMiddleware, (req, res) => {
  const idx = db.jobs.findIndex(j => j.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Puesto no encontrado' });
  db.jobs.splice(idx, 1);
  res.json({ message: 'Puesto eliminado correctamente' });
});

module.exports = router;
