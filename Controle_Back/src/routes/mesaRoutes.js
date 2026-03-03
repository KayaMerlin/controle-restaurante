const express = require('express');
const router = express.Router();
const mesaController = require('../controllers/mesaController');
const comandaController = require('../controllers/comandaController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', mesaController.criarMesa);
router.get('/', mesaController.listarMesas);
router.put('/:id', mesaController.atualizarMesa);
router.put('/:id/status', mesaController.atualizarStatusMesa);
router.delete('/:id', mesaController.deletarMesa);

router.get('/:mesaId/comanda-ativa', comandaController.getComandaAtivaPorMesa);

module.exports = router;