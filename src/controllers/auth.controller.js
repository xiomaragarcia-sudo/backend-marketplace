const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

const signToken = (user, roleName) =>
  jwt.sign(
    { id: user.id, nombre: user.nombre, email: user.email, role: roleName },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

const publicUser = (user, roleName) => ({
  id: user.id,
  nombre: user.nombre,
  email: user.email,
  role: roleName
});

// POST /api/auth/register  -> todo usuario nuevo se registra como CUSTOMER
exports.register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y contraseña son requeridos',
        data: null
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres',
        data: null
      });
    }

    const exists = await User.findOne({ where: { email: email.toLowerCase() } });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        data: null
      });
    }

    const role = await Role.findOne({ where: { nombre: Role.CUSTOMER } });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nombre,
      email: email.toLowerCase(),
      password: hash,
      roleId: role.id
    });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente',
      data: { token: signToken(user, role.nombre), user: publicUser(user, role.nombre) }
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      data: null
    });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos',
        data: null
      });
    }

    const user = await User.scope('withPassword').findOne({
      where: { email: email.toLowerCase() },
      include: [{ model: Role, as: 'role' }]
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: { token: signToken(user, user.role.nombre), user: publicUser(user, user.role.nombre) }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      data: null
    });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Role, as: 'role' }]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Usuario autenticado',
      data: publicUser(user, user.role.nombre)
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      data: null
    });
  }
};
