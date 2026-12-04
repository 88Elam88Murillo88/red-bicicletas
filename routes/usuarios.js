const express = require('express');
const router = express.Router();
const controller = require('../controllers/usuarioController');

router.get('/create', controller.create_get);
router.post('/create', controller.create);

router.get('/confirmacion/:token',
    controller.confirmacion_get);

router.post('/confirmacion/:token',
    controller.confirmacion);

router.get('/login', controller.login_get);
router.post('/login', controller.login);

router.post('/logout', controller.logout);

module.exports = router;