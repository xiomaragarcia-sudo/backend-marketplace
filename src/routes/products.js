const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth');

// CUSTOMER y ADMIN pueden ver el catálogo
router.get('/', authenticate, authorize('CUSTOMER', 'ADMIN'), productController.getAllProducts);
router.get('/:id', authenticate, authorize('CUSTOMER', 'ADMIN'), productController.getProductById);

// Solo ADMIN puede crear, editar y eliminar
router.post('/', authenticate, authorize('ADMIN'), productController.createProduct);
router.put('/:id', authenticate, authorize('ADMIN'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('ADMIN'), productController.deleteProduct);

module.exports = router;
