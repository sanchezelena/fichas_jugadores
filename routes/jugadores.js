const express = require('express');
const router = express.Router();
const controller = require('../controllers/jugadoresController');

router.get('/', controller.getAllJugadores);
router.get('/:id', controller.getJugadorById);
router.post('/', controller.createJugador);
router.put('/:id', controller.updateJugador);
router.delete('/:id', controller.deleteJugador);

module.exports = router;
