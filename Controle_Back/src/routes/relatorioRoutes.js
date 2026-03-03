const express = require('express');
const router = express.Router();
const relatorioController = require('../controllers/relatorioController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/vendas', relatorioController.relatorioVendas);
router.get('/estoque', relatorioController.relatorioEstoque);

module.exports = router;