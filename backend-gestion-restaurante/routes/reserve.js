const express = require('express');
const { Reservation } = require('../models');

const router = express.Router();

// GET /api/reserve - obtener todas las reservas
router.get('/', async (req, res) => {
  try {
    const reservas = await Reservation.findAll();
    res.json(reservas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las reservas' });
  }
});

// POST /api/reserve/create - crear reserva
router.post('/create', async (req, res) => {
  try {
    const { nombre, apellido, fecha, hora, comensales } = req.body;

    if (!nombre || !apellido || !fecha || !hora || !comensales) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    // Precio fijo por comensal (simulado)
    const precioPorComensal = 15.0;
    const montoTotal = Number(comensales) * precioPorComensal;

    const reserva = await Reservation.create({
      nombre,
      apellido,
      fecha,
      hora,
      comensales,
      montoTotal,
      estadoPago: 'pendiente',
    });

    res.status(201).json(reserva);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la reserva' });
  }
});

// PUT /api/reserve/update/:id - actualizar reserva
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, fecha, hora, comensales } = req.body;

    const reserva = await Reservation.findByPk(id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });

    if (nombre) reserva.nombre = nombre;
    if (apellido) reserva.apellido = apellido;
    if (fecha) reserva.fecha = fecha;
    if (hora) reserva.hora = hora;
    if (comensales) reserva.comensales = comensales;

    await reserva.save();
    res.json(reserva);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la reserva' });
  }
});

// POST /api/reserve/:id/pay - pasarela de pago simulada
router.post('/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    const { cardNumber, cardHolder, expiry, cvv } = req.body;

    const reserva = await Reservation.findByPk(id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });

    // Validaciones básicas (3/5 realismo)
    if (!cardNumber || !cardHolder || !expiry || !cvv) {
      return res.status(400).json({ error: 'Datos de pago incompletos' });
    }

    if (String(cardNumber).replace(/\s+/g, '').length < 13 || String(cardNumber).replace(/\s+/g, '').length > 19) {
      return res.status(400).json({ error: 'Número de tarjeta inválido' });
    }

    if (String(cvv).length < 3 || String(cvv).length > 4) {
      return res.status(400).json({ error: 'CVV inválido' });
    }

    // Simulación de procesador de pagos
    const referenciaPago = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    reserva.estadoPago = 'pagado';
    reserva.metodoPago = 'tarjeta';
    reserva.referenciaPago = referenciaPago;
    await reserva.save();

    res.json({
      message: 'Pago procesado correctamente',
      gateway: {
        status: 'approved',
        reference: referenciaPago,
        amount: reserva.montoTotal,
        brand: 'VISA/MASTERCARD (simulado)',
      },
      reserva,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar el pago' });
  }
});

// DELETE /api/reserve/delete/:id - eliminar reserva
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reservation.findByPk(id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });

    await reserva.destroy();
    res.json({ message: 'Reserva eliminada' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la reserva' });
  }
});

module.exports = router;
