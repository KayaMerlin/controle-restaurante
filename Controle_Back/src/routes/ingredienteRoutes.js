const express = require('express');
const router = express.Router();
const ingredienteController = require('../controllers/ingredienteController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', ingredienteController.listarIngredientes);
router.post('/', ingredienteController.criarIngrediente);
router.put('/:id', ingredienteController.atualizarIngrediente);
router.delete('/:id', ingredienteController.deletarIngrediente);

module.exports = router;