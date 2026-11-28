const sequelize = require('../config/database');
const Role = require('./Role');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');

// Relaciones
Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Category.hasMany(Product, { foreignKey: 'CategoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'CategoryId', as: 'category' });

// Crea los roles base si no existen
async function seedRoles() {
  await Role.findOrCreate({
    where: { nombre: Role.CUSTOMER },
    defaults: { descripcion: 'Cliente: puede ver el catálogo y el detalle de productos' }
  });
  await Role.findOrCreate({
    where: { nombre: Role.ADMIN },
    defaults: { descripcion: 'Administrador: gestiona productos y categorías' }
  });
}

module.exports = { sequelize, Role, User, Category, Product, seedRoles };
