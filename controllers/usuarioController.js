const crypto = require('crypto');
const Usuario = require('../models/usuario');
const Token = require('../models/token');
const enviarCorreo = require('../config/mailer');

function hashToken(token) {
    return crypto.createHash('sha256')
        .update(token)
        .digest('hex');
}

exports.create_get = (req, res) => {
    res.render('usuarios/create', {
        title: 'Registro de usuarios'
    });
};

exports.create = async (req, res, next) => {
    try {
        const { nombre, email, password, confirmPassword } = req.body;

        if (
            typeof nombre !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            password !== confirmPassword
        ) {
            return res.status(400).render('usuarios/create', {
                title: 'Registro de usuarios',
                error: 'Datos incorrectos o contraseñas diferentes'
            });
        }

        const usuario = await Usuario.create({
            nombre,
            email,
            password
        });

        const codigo = crypto.randomBytes(32).toString('hex');

        await Token.create({
            _userId: usuario._id,
            token: hashToken(codigo)
        });

        const baseUrl = process.env.BASE_URL ||
            'http://localhost:3000';

        const enlace =
            `${baseUrl}/usuarios/confirmacion/${codigo}`;

        await enviarCorreo(
            usuario.email,
            'Verificación de cuenta',
            `Confirma tu cuenta en: ${enlace}`
        );

        res.status(201).render('usuarios/mensaje', {
            title: 'Registro exitoso',
            mensaje: 'Usuario registrado. Revisa el correo de verificación.'
        });

    } catch (error) {
        if (error.code === 11000 ||
            error.name === 'ValidationError') {

            return res.status(400).render('usuarios/create', {
                title: 'Registro de usuarios',
                error: error.code === 11000
                    ? 'El correo ya está registrado'
                    : error.message
            });
        }

        next(error);
    }
};

exports.confirmacion_get = (req, res) => {
    res.render('usuarios/mensaje', {
        title: 'Verificación de cuenta',
        mensaje: 'Presiona el botón para verificar tu cuenta.',
        codigo: req.params.token
    });
};

exports.confirmacion = async (req, res, next) => {
    try {
        const token = await Token.findOne({
            token: hashToken(req.params.token),
            createdAt: {
                $gt: new Date(Date.now() - 43200000)
            }
        });

        if (!token) {
            return res.status(400).render('usuarios/mensaje', {
                title: 'Verificación',
                mensaje: 'Token inválido o expirado.'
            });
        }

        const usuario = await Usuario.findByIdAndUpdate(
            token._userId,
            { $set: { verificado: true } }
        );

        await Token.deleteMany({
            _userId: token._userId
        });

        res.status(usuario ? 200 : 404)
            .render('usuarios/mensaje', {
                title: 'Verificación',
                mensaje: usuario
                    ? 'Cuenta verificada correctamente.'
                    : 'Usuario no encontrado.'
            });

    } catch (error) {
        next(error);
    }
};

exports.login_get = (req, res) => {
    if (req.isAuthenticated()) {
        return res.redirect('/');
    }

    res.render('usuarios/login', {
        title: 'Iniciar sesión'
    });
};

exports.login = (req, res, next) => {
    const passport = require('../config/passport');

    passport.authenticate('local', (error, usuario, info) => {
        if (error) {
            return next(error);
        }

        if (!usuario) {
            return res.status(401).render('usuarios/login', {
                title: 'Iniciar sesión',
                error: info?.message || 'Credenciales incorrectas'
            });
        }

        req.logIn(usuario, error => {
            if (error) {
                return next(error);
            }

            res.redirect('/');
        });

    })(req, res, next);
};

exports.logout = (req, res, next) => {
    req.logout(error => {
        if (error) {
            return next(error);
        }

        req.session.destroy(error => {
            if (error) {
                return next(error);
            }

            res.clearCookie('redbicicletas.sid');
            res.redirect('/');
        });
    });
};