const express = require('express');
const router = express.Router();
const controller = require('../controllers/bicicletaController');

router.get('/', controller.index);

router.get('/create', controller.createGet);
router.post('/create', controller.createPost);

router.get('/:id/update', controller.updateGet);
router.post('/:id/update', controller.updatePost);

router.post('/:id/delete', controller.deletePost);

module.exports = router;
