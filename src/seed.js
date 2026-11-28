// Carga datos de prueba para la tarea: usuarios, categorías e imágenes de productos.
// Uso: npm run seed   (se puede ejecutar varias veces, no duplica datos)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Role, User, Category, Product, seedRoles } = require('./models');

const img = (id) => `https://images.unsplash.com/photo-${id}?w=800&q=80`;

const CATEGORIES = [
  { nombre: 'Computadoras', descripcion: 'Laptops, monitores y equipos de cómputo' },
  { nombre: 'Periféricos', descripcion: 'Teclados, mouse, webcams y accesorios' },
  { nombre: 'Audio', descripcion: 'Audífonos, parlantes y sonido' },
  { nombre: 'Wearables', descripcion: 'Relojes y pulseras inteligentes' },
  { nombre: 'Gaming', descripcion: 'Mandos y accesorios para videojuegos' },
  { nombre: 'Oficina', descripcion: 'Impresoras y equipos de oficina' }
];

// nombre -> [categoría, imagen, precio, descripción]
const PRODUCTS = {
  'Laptop Lenovo IdeaPad 5': ['Computadoras', img('1588872657578-7efd1f1555ed'), 2899.9, 'Laptop de 15.6 pulgadas con Ryzen 7, 16GB RAM y SSD de 512GB'],
  'Mouse Logitech MX Master 3S': ['Periféricos', img('1527864550417-7fd91fc51a46'), 449, 'Mouse inalámbrico ergonómico con clic silencioso'],
  'Teclado Mecánico Redragon Kumara': ['Periféricos', img('1587829741301-dc798b83add3'), 189.9, 'Teclado mecánico TKL con switches rojos y retroiluminación'],
  'Monitor Samsung Odyssey G5 27': ['Computadoras', img('1527443224154-c4a3942d3acf'), 1199, 'Monitor curvo QHD de 165Hz para gaming'],
  'Audífonos Sony WH-1000XM5': ['Audio', img('1618366712010-f4ae9c647dcb'), 1399, 'Audífonos inalámbricos con cancelación de ruido'],
  'Smartwatch Xiaomi Mi Band 8 Pro': ['Wearables', img('1523275335684-37898b6baf30'), 229.9, 'Nueva versión con pantalla más grande'],
  'Webcam Logitech C920': ['Periféricos', null, 299, 'Cámara web Full HD 1080p con micrófono estéreo'],
  'Smartwatch Xiaomi Mi Band 9': ['Wearables', img('1546868871-7041f2a55e12'), 199.9, 'Pulsera inteligente con monitoreo de salud'],
  'Parlante JBL Flip 6': ['Audio', img('1608043152269-423dbba4e7e1'), 499.9, 'Parlante bluetooth portátil resistente al agua'],
  'Apple AirPods Pro 2': ['Audio', img('1572569511254-d8f925fe2cbb'), 1099, 'Audífonos in-ear con cancelación activa de ruido'],
  'Mando Xbox Wireless': ['Gaming', img('1600080972464-8e5f35f63d08'), 279, 'Control inalámbrico para Xbox y PC'],
  'Impresora HP Color LaserJet': ['Oficina', img('1612815154858-60aa4c59eaa6'), 1549, 'Impresora multifuncional láser a color'],
  'MacBook Pro 14': ['Computadoras', img('1496181133206-80ce9b88a853'), 7999, 'Chip M3 Pro, 18GB de memoria unificada y SSD de 512GB']
};

const USERS = [
  { nombre: 'Administrador NovaMarket', email: 'admin@novamarket.com', password: 'Admin123!', role: Role.ADMIN },
  { nombre: 'Cliente NovaMarket', email: 'cliente@novamarket.com', password: 'Cliente123!', role: Role.CUSTOMER }
];

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedRoles();

    for (const u of USERS) {
      const role = await Role.findOne({ where: { nombre: u.role } });
      const password = await bcrypt.hash(u.password, 10);
      const user = await User.findOne({ where: { email: u.email } });
      if (user) {
        await user.update({ nombre: u.nombre, password, roleId: role.id });
      } else {
        await User.create({ nombre: u.nombre, email: u.email, password, roleId: role.id });
      }
      console.log(`${user ? 'Actualizado' : 'Creado'}: ${u.email} (${u.role})`);
    }

    const catIds = {};
    for (const c of CATEGORIES) {
      const cat = (await Category.findOne({ where: { nombre: c.nombre } })) || (await Category.create(c));
      catIds[c.nombre] = cat.id;
    }
    console.log('Categorías:', Object.keys(catIds).join(', '));

    for (const [nombre, [cat, ImageUrl, precio, descripcion]] of Object.entries(PRODUCTS)) {
      let product = await Product.findOne({ where: { nombre } });
      const created = !product;
      if (!product) product = await Product.create({ nombre, precio, descripcion });
      await product.update({ CategoryId: catIds[cat], ImageUrl });
      console.log(`${created ? 'Nuevo   ' : 'Asignado'} ${nombre} -> ${cat}`);
    }

    console.log('Datos de prueba cargados');
    process.exit(0);
  } catch (error) {
    console.error('Error en el seed:', error);
    process.exit(1);
  }
})();
