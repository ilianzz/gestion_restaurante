const express = require('express');
const { User } = require('../models');
const bcrypt = require('bcrypt');

const router = express.Router();

// GET /api/user - listar usuarios
router.get('/', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// POST /api/user/registro - crear usuario (registro desde frontend)
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password, admin } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const existingUser = await User.findOne({ where: { correo: email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      nombre,
      correo: email,
      contraseña: hashedPassword,
      rol: admin ? 'admin' : 'cliente',
    });

    res.status(201).json({
      message: 'Usuario registrado correctamente',
      user,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al registrar el usuario' });
  }
});

// PUT /api/user/update/:id - actualizar usuario
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, admin } = req.body;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    if (nombre) user.nombre = nombre;
    if (email) user.correo = email;
    if (typeof admin === 'boolean') user.rol = admin ? 'admin' : 'cliente';
    if (password) {
      user.contraseña = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.json({ message: 'Usuario actualizado', user });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el usuario' });
  }
});

// DELETE /api/user/delete/:id - eliminar usuario
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    await user.destroy();
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el usuario' });
  }
});

// PUT /api/user/disable/:id - deshabilitar usuario
router.put('/disable/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    user.activo = false;
    await user.save();
    res.json({ message: 'Usuario deshabilitado', user });
  } catch (error) {
    res.status(500).json({ error: 'Error al deshabilitar el usuario' });
  }
});

// PUT /api/user/enable/:id - habilitar usuario
router.put('/enable/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    user.activo = true;
    await user.save();
    res.json({ message: 'Usuario habilitado', user });
  } catch (error) {
    res.status(500).json({ error: 'Error al habilitar el usuario' });
  }
});

module.exports = router;
