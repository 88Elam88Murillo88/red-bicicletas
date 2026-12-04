const express = require('express');
const router = express.Router();
const Usuario = require('../../models/usuario');
const { generarToken } = require('../../config/jwt');

router.post(['/auth/login', '/authenticate'], async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() || !password) {
            return res.status(400).json({
                error: 'Correo y contraseña requeridos'
            });
        }

        const usuario = await Usuario.findOne({
            email: email.trim().toLowerCase()
        }).select('+password');

        if (!usuario ||
            !(await usuario.validPassword(password))) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        if (!usuario.verificado) {
            return res.status(403).json({
                error: 'Debes verificar tu cuenta'
            });
        }

        res.json({
            token: generarToken(usuario),
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email
            }
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;