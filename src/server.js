require('dotenv').config();
const app = require('./app');
const { sequelize, seedRoles } = require('./models');

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida');

    // alter solo cuando se cambian modelos (DB_SYNC_ALTER=true), evita índices duplicados
    await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === 'true' });
    console.log('Modelos sincronizados');

    await seedRoles();
    console.log('Roles CUSTOMER y ADMIN verificados');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();
