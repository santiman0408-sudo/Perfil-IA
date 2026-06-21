# 🇵🇪 TALENTIA PERÚ — Plataforma de Reclutamiento con IA

Sistema full stack profesional para reclutamiento y selección de personal en empresas peruanas, potenciado con Inteligencia Artificial (Claude de Anthropic).

---

## 🏗️ Arquitectura

```
perfil-ia/
├── backend/          # Node.js + Express API REST
│   ├── config/       # Base de datos in-memory (seed data incluido)
│   ├── middleware/   # JWT Auth
│   ├── routes/       # auth, jobs, candidates, applications, ai, dashboard
│   └── server.js
├── frontend/         # React + Vite SPA
│   └── src/
│       ├── context/  # AuthContext
│       ├── pages/    # Dashboard, Jobs, Candidates, Pipeline, AITools
│       ├── components/ # Layout, Sidebar
│       └── utils/    # API client
└── README.md
```

---

## ⚡ Inicio Rápido

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edita .env y agrega tu ANTHROPIC_API_KEY
npm install
npm run dev
# → http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 3. Login demo

| Email | Contraseña | Rol |
|---|---|---|
| admin@perfilia.pe | Admin123! | Admin |
| rrhh@bcp.com.pe | Rrhh123! | Recruiter |

---

## 🚀 Funcionalidades

### 📊 Dashboard
- KPIs en tiempo real: puestos activos, candidatos, aplicaciones
- Gráficos de barras (aplicaciones mensuales) y donut (pipeline)
- Top puestos por aplicaciones
- Top candidatos por AI Score

### 💼 Gestión de Puestos
- CRUD completo de vacantes
- Filtros por búsqueda, estado, departamento
- Detalle con aplicaciones, ranking IA y cambio de estado
- Campos: salario PEN, modalidad, skills, requisitos, beneficios

### 👥 Base de Candidatos
- Registro de candidatos con CV texto
- Panel lateral de detalle
- **Análisis IA de CV** (Claude API): score, fortalezas, brechas, recomendación, preguntas de entrevista
- Ordenamiento automático por AI Score

### 📋 Pipeline Kanban
- Tablero visual: Postulado → Revisión → Entrevista → Técnico → Oferta → Contratado
- Mover candidatos entre etapas con un clic
- AI Score visible en cada card

### 🤖 Herramientas IA (Claude API)
1. **Chat TalentIA**: Asistente experto en RRHH peruano, legislación laboral, salarios
2. **Generador de Job Descriptions**: Crea JDs profesionales optimizadas para el mercado peruano
3. **Ranking de Candidatos**: Clasificación automática por match de skills, experiencia y salario

---

## 🔧 Variables de Entorno

```env
PORT=3001
JWT_SECRET=tu_secret_aqui
ANTHROPIC_API_KEY=sk-ant-...   # Obtener en console.anthropic.com
FRONTEND_URL=http://localhost:5173
```

> **Sin API Key**: El sistema funciona en modo demo con respuestas simuladas.
> **Con API Key**: Todas las funciones IA usan Claude Sonnet 4 real.

---

## 🛡️ Seguridad
- JWT tokens con expiración 8h
- Bcrypt para contraseñas (salt 10)
- Helmet.js para headers HTTP seguros
- CORS configurado por dominio
- Validación de inputs en backend

---

## 🗄️ Base de Datos

Actualmente usa **almacenamiento in-memory** con datos seed incluidos.

### Para producción, migrar a:
```bash
# PostgreSQL (recomendado)
npm install pg sequelize

# MongoDB
npm install mongoose
```

Los modelos están en `backend/config/database.js` listos para mapear a ORM.

---

## 📦 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite, React Router v6, Recharts |
| Backend | Node.js, Express 4, JWT, Bcrypt |
| IA | Anthropic Claude (claude-sonnet-4) |
| Estilos | CSS Variables custom, diseño dark theme |
| Auth | JWT Bearer tokens |

---

## 🇵🇪 Adaptaciones para Perú
- Moneda en **Soles (PEN)**
- Modalidades: presencial, remoto, híbrido
- Referencias a empresas: BCP, Yape, Rappi, Intercorp
- Legislación laboral: CTS, gratificaciones, ESSALUD
- Ciudades: Lima distritos, provincias
- Fuentes de reclutamiento: Computrabajo, Bumeran, LinkedIn
