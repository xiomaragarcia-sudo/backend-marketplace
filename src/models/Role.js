const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true
  },
  descripcion: {
    type: DataTypes.STRING(150),
    allowNull: true
  }
}, {
  tableName: 'roles',
  timestamps: true
});

Role.CUSTOMER = 'CUSTOMER';
Role.ADMIN = 'ADMIN';

module.exports = Role;
