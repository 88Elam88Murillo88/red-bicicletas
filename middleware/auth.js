const Usuario = require('../models/usuario');
const { verificarToken } = require('../config/jwt');

exports.requiereLogin = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }

    res.redirect('/usuarios/login');
};

exports.requiereJWT = async (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const coincidencia = authorization.match(/^Bearer (\S+)$/i);

    if (!coincidencia) {
        return res.status(401).json({
            error: 'Token requerido'
        });
    }

    let datos;

    try {
        datos = verificarToken(coincidencia[1]);
    } catch (error) {
        return res.status(401).json({
            error: 'Token inválido o expirado'
        });
    }

    if (typeof datos.sub !== 'string' ||
        !/^[a-f0-9]{24}$/i.test(datos.sub)) {
        return res.status(401).json({
            error: 'Token inválido'
        });
    }

    try {
        const usuario = await Usuario.findById(datos.sub);

        if (!usuario || !usuario.verificado) {
            return res.status(401).json({
                error: 'Usuario no autorizado'
            });
        }

        req.usuarioAPI = usuario;
        next();

    } catch (error) {
        next(error);
    }
};

exports.protegerEscritura = (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    return exports.requiereJWT(req, res, next);
};