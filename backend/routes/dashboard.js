const express = require('express');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/stats', authMiddleware, (req, res) => {
  const totalJobs = db.jobs.filter(j => j.status === 'active').length;
  const totalCandidates = db.candidates.length;
  const totalApplications = db.applications.length;
  const hired = db.applications.filter(a => a.status === 'contratado').length;
  const avgScore = db.candidates.length > 0
    ? Math.round(db.candidates.reduce((sum, c) => sum + c.aiScore, 0) / db.candidates.length)
    : 0;
  const conversionRate = totalApplications > 0 ? Math.round((hired / totalApplications) * 100) : 0;

  const byStatus = db.applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  const byDepartment = db.jobs.reduce((acc, job) => {
    acc[job.department] = (acc[job.department] || 0) + job.applicants;
    return acc;
  }, {});

  const topJobs = [...db.jobs]
    .sort((a, b) => b.applicants - a.applicants)
    .slice(0, 5)
    .map(j => ({ id: j.id, title: j.title, company: j.company, applicants: j.applicants, status: j.status }));

  const topCandidates = [...db.candidates]
    .sort((a, b) => b.aiScore - a.aiScore)
    .slice(0, 5)
    .map(c => ({ id: c.id, name: c.name, title: c.title, aiScore: c.aiScore, skills: c.skills.slice(0, 3) }));

  const timeToHire = 18;
  const sourceBreakdown = { 'LinkedIn': 40, 'Computrabajo': 25, 'Bumeran': 20, 'Referidos': 15 };

  res.json({
    summary: { totalJobs, totalCandidates, totalApplications, hired, avgScore, conversionRate, timeToHire },
    pipeline: byStatus,
    byDepartment,
    topJobs,
    topCandidates,
    sourceBreakdown,
    monthlyTrend: [
      { month: 'Ago', applications: 28, hired: 3 },
      { month: 'Sep', applications: 35, hired: 4 },
      { month: 'Oct', applications: 42, hired: 5 },
      { month: 'Nov', applications: totalApplications, hired }
    ]
  });
});

module.exports = router;
