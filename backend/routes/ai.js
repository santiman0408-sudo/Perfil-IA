const express = require('express');
const db = require('../config/database');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

async function callClaude(prompt, systemPrompt) {
  if (!ANTHROPIC_API_KEY) {
    return { error: 'API Key no configurada', mock: true };
  }
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1500,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await response.json();
    return data.content?.[0]?.text || 'Sin respuesta';
  } catch (err) {
    console.error('Error Claude API:', err.message);
    return null;
  }
}

// POST /api/ai/analyze-cv
router.post('/analyze-cv', authMiddleware, async (req, res) => {
  const { candidateId, jobId } = req.body;
  const candidate = db.candidates.find(c => c.id === candidateId);
  const job = jobId ? db.jobs.find(j => j.id === jobId) : null;

  if (!candidate) return res.status(404).json({ error: 'Candidato no encontrado' });

  const systemPrompt = `Eres un experto en RRHH para el mercado peruano. Analiza perfiles de candidatos y proporciona evaluaciones detalladas en español. Responde SOLO en JSON válido sin markdown ni backticks.`;

  const prompt = `Analiza este candidato${job ? ` para el puesto de "${job.title}"` : ''}:

CANDIDATO:
- Nombre: ${candidate.name}
- Título: ${candidate.title}
- Experiencia: ${candidate.experience} años
- Educación: ${candidate.education}
- Habilidades: ${candidate.skills.join(', ')}
- Resumen: ${candidate.summary}
- Texto CV: ${candidate.cvText}
- Expectativa salarial: S/ ${candidate.salary_expectation}
${job ? `
PUESTO REQUERIDO:
- Título: ${job.title}
- Empresa: ${job.company}
- Requisitos: ${job.requirements?.join(', ')}
- Skills requeridas: ${job.skills?.join(', ')}
- Salario ofrecido: S/ ${job.salary?.min} - S/ ${job.salary?.max}
` : ''}

Responde SOLO con este JSON exacto:
{
  "score": <número 0-100>,
  "nivel": "<Junior|Mid-Level|Senior|Lead>",
  "fortalezas": ["<fortaleza1>", "<fortaleza2>", "<fortaleza3>"],
  "brechas": ["<brecha1>", "<brecha2>"],
  "match_skills": <número 0-100>,
  "match_experiencia": <número 0-100>,
  "match_salario": <número 0-100>,
  "recomendacion": "<CONTRATAR|ENTREVISTAR|CONSIDERAR|DESCARTAR>",
  "resumen": "<párrafo de 2-3 oraciones con evaluación>",
  "preguntas_entrevista": ["<pregunta1>", "<pregunta2>", "<pregunta3>"]
}`;

  let analysis;
  const rawResult = await callClaude(prompt, systemPrompt);

  if (!rawResult || rawResult.mock) {
    // Mock response for development
    analysis = {
      score: candidate.aiScore,
      nivel: candidate.experience >= 5 ? 'Senior' : candidate.experience >= 3 ? 'Mid-Level' : 'Junior',
      fortalezas: candidate.skills.slice(0, 3).map(s => `Experiencia sólida en ${s}`),
      brechas: ['Certificaciones adicionales recomendadas'],
      match_skills: job ? Math.floor(Math.random() * 30) + 65 : 80,
      match_experiencia: Math.min(100, candidate.experience * 12),
      match_salario: job ? (candidate.salary_expectation <= job.salary?.max ? 90 : 60) : 75,
      recomendacion: candidate.aiScore >= 85 ? 'CONTRATAR' : candidate.aiScore >= 70 ? 'ENTREVISTAR' : 'CONSIDERAR',
      resumen: `${candidate.name} presenta un perfil ${candidate.experience >= 5 ? 'sénior' : 'competente'} con experiencia relevante en ${candidate.skills.slice(0, 2).join(' y ')}.`,
      preguntas_entrevista: [
        `¿Cuénteme sobre su experiencia con ${candidate.skills[0]}?`,
        '¿Cómo manejas proyectos con plazos ajustados?',
        '¿Cuál fue tu mayor logro técnico en el último año?'
      ],
      mock: true
    };
  } else {
    try {
      const cleanJson = rawResult.replace(/```json|```/g, '').trim();
      analysis = JSON.parse(cleanJson);
    } catch {
      analysis = { resumen: rawResult, score: candidate.aiScore, mock: false };
    }
  }

  // Update candidate with analysis
  const idx = db.candidates.findIndex(c => c.id === candidateId);
  if (idx !== -1) {
    db.candidates[idx].aiAnalysis = analysis;
    db.candidates[idx].aiScore = analysis.score || candidate.aiScore;
  }

  res.json({ candidateId, analysis });
});

// POST /api/ai/rank-candidates
router.post('/rank-candidates', authMiddleware, async (req, res) => {
  const { jobId } = req.body;
  const job = db.jobs.find(j => j.id === jobId);
  if (!job) return res.status(404).json({ error: 'Puesto no encontrado' });

  const applications = db.applications.filter(a => a.jobId === jobId);
  const candidatesWithApps = applications.map(app => {
    const candidate = db.candidates.find(c => c.id === app.candidateId);
    return { ...candidate, applicationId: app.id, applicationStatus: app.status };
  }).filter(Boolean);

  if (candidatesWithApps.length === 0) return res.json({ ranking: [], jobId });

  const jobSkills = job.skills.map(s => s.toLowerCase());
  const ranked = candidatesWithApps.map(c => {
    const candidateSkills = c.skills.map(s => s.toLowerCase());
    const matchCount = candidateSkills.filter(s => jobSkills.includes(s)).length;
    const skillMatch = jobSkills.length > 0 ? Math.round((matchCount / jobSkills.length) * 100) : 70;
    const expMatch = Math.min(100, c.experience * 12);
    const salaryMatch = c.salary_expectation <= job.salary?.max ? 90 : 50;
    const compositeScore = Math.round((c.aiScore * 0.5) + (skillMatch * 0.3) + (expMatch * 0.1) + (salaryMatch * 0.1));

    return {
      candidateId: c.id,
      applicationId: c.applicationId,
      name: c.name,
      title: c.title,
      experience: c.experience,
      skills: c.skills,
      aiScore: c.aiScore,
      skillMatch,
      expMatch,
      salaryMatch,
      compositeScore,
      status: c.applicationStatus,
      recommendation: compositeScore >= 85 ? 'TOP' : compositeScore >= 70 ? 'RECOMENDADO' : 'CONSIDERAR'
    };
  }).sort((a, b) => b.compositeScore - a.compositeScore);

  res.json({ ranking: ranked, jobId, jobTitle: job.title, total: ranked.length });
});

// POST /api/ai/generate-jd
router.post('/generate-jd', authMiddleware, async (req, res) => {
  const { role, company, sector, experience, skills, modality } = req.body;
  if (!role || !company) return res.status(400).json({ error: 'Rol y empresa son requeridos' });

  const systemPrompt = `Eres experto en redacción de descripciones de puestos para el mercado laboral peruano. Responde SOLO en JSON válido.`;
  const prompt = `Genera una descripción de puesto profesional para el mercado peruano:
Puesto: ${role}
Empresa: ${company}
Sector: ${sector || 'Tecnología'}
Experiencia requerida: ${experience || '3+'} años
Skills clave: ${skills || 'Por definir'}
Modalidad: ${modality || 'Híbrido'}

Responde con este JSON exacto:
{
  "title": "${role}",
  "description": "<descripción atractiva de 3-4 oraciones>",
  "requirements": ["<req1>", "<req2>", "<req3>", "<req4>", "<req5>"],
  "responsibilities": ["<resp1>", "<resp2>", "<resp3>", "<resp4>"],
  "benefits": ["<ben1>", "<ben2>", "<ben3>", "<ben4>"],
  "skills": ["<skill1>", "<skill2>", "<skill3>", "<skill4>"],
  "salary_range": {"min": <número PEN>, "max": <número PEN>}
}`;

  const rawResult = await callClaude(prompt, systemPrompt);

  if (!rawResult || rawResult.mock) {
    return res.json({
      generated: {
        title: role,
        description: `Buscamos un ${role} talentoso para unirse al equipo de ${company}. Serás parte de un equipo dinámico enfocado en impacto real en el mercado peruano.`,
        requirements: [`${experience || '3'}+ años de experiencia`, 'Titulado universitario', 'Inglés intermedio', 'Trabajo en equipo', 'Orientado a resultados'],
        responsibilities: ['Liderar proyectos estratégicos', 'Colaborar con equipos multidisciplinarios', 'Reportar métricas clave', 'Proponer mejoras continuas'],
        benefits: ['Seguro médico EPS', 'Bono por desempeño', 'Capacitación continua', `Modalidad ${modality || 'híbrida'}`],
        skills: skills ? skills.split(',').map(s => s.trim()) : ['Liderazgo', 'Comunicación', 'Análisis', 'Gestión'],
        salary_range: { min: 5000, max: 9000 }
      },
      mock: true
    });
  }

  try {
    const cleanJson = rawResult.replace(/```json|```/g, '').trim();
    const generated = JSON.parse(cleanJson);
    res.json({ generated });
  } catch {
    res.json({ generated: { description: rawResult }, mock: false });
  }
});

// POST /api/ai/chat
router.post('/chat', authMiddleware, async (req, res) => {
  const { message, context } = req.body;
  if (!message) return res.status(400).json({ error: 'Mensaje requerido' });

  const systemPrompt = `Eres TalentIA, el asistente de RRHH inteligente de Perfil-IA. Ayudas a reclutadores peruanos con:
- Análisis de candidatos y CVs
- Estrategias de reclutamiento para el mercado peruano  
- Legislación laboral peruana (CTS, gratificaciones, ESSALUD, ONP/AFP)
- Tendencias salariales en Lima y provincias
- Mejores prácticas de selección
Responde siempre en español, de forma profesional pero amigable. Sé conciso y útil.`;

  const prompt = context ? `Contexto: ${context}\n\nPregunta: ${message}` : message;
  const result = await callClaude(prompt, systemPrompt);

  if (!result || result.mock) {
    const mockResponses = {
      salario: 'En Lima, los salarios tech oscilan entre S/ 3,500 (Junior) hasta S/ 18,000 (Senior/Lead). El mercado peruano ha crecido 25% en los últimos 2 años.',
      candidato: 'Para evaluar candidatos de forma efectiva, enfócate en: habilidades técnicas verificables, cultura fit, potencial de crecimiento y expectativas salariales realistas.',
      default: 'Hola! Soy TalentIA, tu asistente de RRHH. Puedo ayudarte con análisis de candidatos, estrategias de reclutamiento y tendencias del mercado peruano.'
    };
    const key = message.toLowerCase().includes('salario') ? 'salario' : message.toLowerCase().includes('candidato') ? 'candidato' : 'default';
    return res.json({ response: mockResponses[key], mock: true });
  }

  res.json({ response: result });
});

module.exports = router;
