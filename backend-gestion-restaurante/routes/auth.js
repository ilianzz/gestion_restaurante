// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
require('dotenv').config();

const router = express.Router();

// 🟩 REGISTRO DE USUARIO
router.post('/register', async (req, res) => {
  try {
    console.log('📩 Datos recibidos en registro:', req.body);

    // Compatibilidad con el frontend actual y el modelo
    const nombre = req.body.nombre;
    const correo = req.body.correo || req.body.email;
    const contraseña = req.body.contraseña || req.body.password;
    const esAdmin = req.body.admin === true || req.body.rol === 'admin';
    const rol = esAdmin ? 'admin' : 'cliente';

    if (!nombre || !correo || !contraseña) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ where: { correo } });
    if (existingUser) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(contraseña, 10);

    // Crear nuevo usuario
    const user = await User.create({
      nombre,
      correo,
      contraseña: hashedPassword,
      rol,
    });

    console.log('✅ Usuario registrado correctamente:', user.nombre);

    res.status(201).json({
      message: 'Usuario registrado correctamente',
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error('❌ Error en /register:', error);
    res.status(500).json({ error: 'Error al registrar el usuario' });
  }
});

// 🟦 INICIO DE SESIÓN
router.post('/login', async (req, res) => {
  try {
    console.log('📩 Intento de inicio de sesión:', req.body);

    // Aceptar tanto { correo, contraseña } como { email, password }
    const correo = req.body.correo || req.body.email;
    const contraseña = req.body.contraseña || req.body.password;

    if (!correo || !contraseña) {
      return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
    }

    // Buscar usuario
    const user = await User.findOne({ where: { correo } });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Verificar contraseña
    const valid = await bcrypt.compare(contraseña, user.contraseña);
    if (!valid) return res.status(401).json({ error: 'Contraseña incorrecta' });

    // Generar token con los campos que usa el frontend
    const token = jwt.sign(
      {
        id: user.id,
        nombre: user.nombre,
        email: user.correo,
        admin: user.rol === 'admin',
      },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    console.log(`🔐 Usuario ${user.nombre} inició sesión correctamente`);

    // Compatibilidad con el frontend: espera response.data.data.token
    res.json({
      message: 'Inicio de sesión exitoso',
      data: { token },
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error('❌ Error en /login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

module.exports = router;
