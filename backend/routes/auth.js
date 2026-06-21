const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'perfilia_secret';

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email y contraseña requeridos' });

  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Credenciales incorrectas' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Credenciales incorrectas' });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, company: user.company }
  });
});

router.post('/register', async (req, res) => {
  const { name, email, password, company } = req.body;
  if (!name || !email || !password || !company) return res.status(400).json({ error: 'Todos los campos son requeridos' });
  if (db.users.find(u => u.email === email)) return res.status(409).json({ error: 'El email ya está registrado' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: uuidv4(), name, email, password: hashedPassword, role: 'recruiter', company, createdAt: new Date() };
  db.users.push(newUser);

  const token = jwt.sign({ id: newUser.id, email, role: 'recruiter' }, JWT_SECRET, { expiresIn: '8h' });
  res.status(201).json({
    token,
    user: { id: newUser.id, name, email, role: 'recruiter', company }
  });
});

module.exports = router;
