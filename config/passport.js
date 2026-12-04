const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const Usuario = require('../models/usuario');

passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
}, async (email, password, done) => {
    try {
        const usuario = await Usuario.findOne({
            email: email.trim().toLowerCase()
        }).select('+password');

        if (!usuario || !(await usuario.validPassword(password))) {
            return done(null, false, {
                message: 'Correo o contraseña incorrectos'
            });
        }

        if (!usuario.verificado) {
            return done(null, false, {
                message: 'Debes verificar tu cuenta primero'
            });
        }

        return done(null, usuario);

    } catch (error) {
        return done(error);
    }
}));

passport.serializeUser((usuario, done) => {
    done(null, usuario._id.toString());
});

passport.deserializeUser(async (id, done) => {
    try {
        const usuario = await Usuario.findById(id)
            .select('-password -passwordResetToken -passwordResetTokenExpires');

        done(null, usuario && usuario.verificado ? usuario : false);
    } catch (error) {
        done(error);
    }
});

module.exports = passport;