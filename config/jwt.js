const jwt = require('jsonwebtoken');
const crypto = require('crypto');

if (process.env.NODE_ENV === 'production' &&
    !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET no configurado');
}

const secreto = process.env.JWT_SECRET ||
    crypto.randomBytes(32).toString('hex');

exports.generarToken = (usuario) => {
    return jwt.sign(
        { sub: usuario._id.toString() },
        secreto,
        {
            algorithm: 'HS256',
            expiresIn: '1h',
            issuer: 'red-bicicletas',
            audience: 'red-bicicletas-api'
        }
    );
};

exports.verificarToken = (token) => {
    return jwt.verify(token, secreto, {
        algorithms: ['HS256'],
        issuer: 'red-bicicletas',
        audience: 'red-bicicletas-api'
    });
};