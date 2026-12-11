const { Router } = require('express');
const controller = require('../controllers/plants.controller');
const { validateId, validatePlant } = require('../middlewares/validate');

const router = Router();

// La sesión ya se exige al montar el router en app.js
router.get('/', controller.list);
router.get('/:id', validateId, controller.getById);
router.post('/', validatePlant, controller.create);
router.put('/:id', validateId, validatePlant, controller.update);
router.post('/:id/water', validateId, controller.water);
router.delete('/:id', validateId, controller.remove);

module.exports = router;