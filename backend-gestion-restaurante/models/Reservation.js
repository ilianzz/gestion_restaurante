// models/Reservation.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./user');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  apellido: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  hora: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  comensales: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  estadoPago: {
    type: DataTypes.ENUM('pendiente', 'pagado'),
    defaultValue: 'pendiente',
  },
  metodoPago: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  montoTotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  referenciaPago: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

// Relación: un usuario puede tener muchas reservas
User.hasMany(Reservation, { foreignKey: 'userId' });
Reservation.belongsTo(User, { foreignKey: 'userId' });

module.exports = Reservation;
