const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const { search, skills, status, minScore } = req.query;
  let candidates = [...db.candidates];

  if (search) {
    const q = search.toLowerCase();
    candidates = candidates.filter(c =>
      c.name.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) ||
      c.skills.some(s => s.toLowerCase().includes(q))
    );
  }
  if (skills) {
    const skillList = skills.split(',').map(s => s.trim().toLowerCase());
    candidates = candidates.filter(c => skillList.some(sk => c.skills.map(s => s.toLowerCase()).includes(sk)));
  }
  if (status) candidates = candidates.filter(c => c.status === status);
  if (minScore) candidates = candidates.filter(c => c.aiScore >= parseInt(minScore));

  candidates.sort((a, b) => b.aiScore - a.aiScore);
  res.json({ candidates, total: candidates.length });
});

router.get('/:id', authMiddleware, (req, res) => {
  const candidate = db.candidates.find(c => c.id === req.params.id);
  if (!candidate) return res.status(404).json({ error: 'Candidato no encontrado' });
  const applications = db.applications.filter(a => a.candidateId === candidate.id)
    .map(app => ({ ...app, job: db.jobs.find(j => j.id === app.jobId) }));
  res.json({ ...candidate, applications });
});

router.post('/', authMiddleware, (req, res) => {
  const { name, email, phone, location, title, experience, education, skills, summary, salary_expectation, availability, cvText } = req.body;
  if (!name || !email || !title) return res.status(400).json({ error: 'Nombre, email y título son requeridos' });
  if (db.candidates.find(c => c.email === email)) return res.status(409).json({ error: 'Email ya registrado' });

  const newCandidate = {
    id: uuidv4(), name, email, phone: phone || '', location: location || '',
    title, experience: experience || 0, education: education || '',
    skills: skills || [], summary: summary || '',
    salary_expectation: salary_expectation || 0,
    availability: availability || 'inmediata',
    cvText: cvText || '',
    aiScore: Math.floor(Math.random() * 30) + 60,
    aiAnalysis: null, status: 'available',
    createdAt: new Date()
  };
  db.candidates.push(newCandidate);
  res.status(201).json(newCandidate);
});

router.put('/:id', authMiddleware, (req, res) => {
  const idx = db.candidates.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Candidato no encontrado' });
  db.candidates[idx] = { ...db.candidates[idx], ...req.body, id: req.params.id };
  res.json(db.candidates[idx]);
});

module.exports = router;
