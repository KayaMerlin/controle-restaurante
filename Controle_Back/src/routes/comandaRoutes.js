const express = require('express');
const router = express.Router();
const comandaController = require('../controllers/comandaController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', comandaController.abrirComanda);
router.post('/:id/itens', comandaController.adicionarItem);
router.get('/:id', comandaController.detalharComanda);
router.post('/:id/pagar', comandaController.fecharComanda);

module.exports = router;