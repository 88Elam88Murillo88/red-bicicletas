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


const GoogleStrategy =
    require('passport-google-oauth20').Strategy;

const crypto = require('node:crypto');

if (process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL) {

    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
        state: true
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const correo = profile.emails?.[0];
            const email = correo?.value?.trim().toLowerCase();

            const verificado =
                correo?.verified === true ||
                correo?.verified === 'true' ||
                profile._json?.email_verified === true ||
                profile._json?.verified_email === true;

            if (!profile.id || !email || !verificado) {
                return done(null, false);
            }

            await Usuario.init();

            let usuario = await Usuario.findOne({
                googleId: profile.id
            });

            if (usuario) {
                return done(
                    null,
                    usuario.verificado ? usuario : false
                );
            }

            const existente = await Usuario.findOne({ email });

            if (existente) {
                return done(null, false, {
                    message: 'La cuenta ya existe'
                });
            }

            usuario = await Usuario.create({
                nombre: profile.displayName || 'Usuario Google',
                email,
                password: crypto.randomBytes(24).toString('hex'),
                googleId: profile.id,
                verificado: true
            });

            return done(null, usuario);

        } catch (error) {
            return done(error);
        }
    }));
}

const FacebookStrategy = require('passport-facebook').Strategy;

if (
    process.env.FACEBOOK_APP_ID &&
    process.env.FACEBOOK_APP_SECRET &&
    process.env.FACEBOOK_CALLBACK_URL
) {
    passport.use(new FacebookStrategy({
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL,
        profileFields: ['id', 'displayName', 'email'],
        state: true
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            let usuario = await Usuario.findOne({
                facebookId: profile.id
            });

            if (usuario) {
                return done(null, usuario);
            }

            const email = profile.emails?.[0]?.value
                ?.trim().toLowerCase();

            if (!email) {
                return done(null, false, {
                    message: 'Facebook no proporcionó un correo'
                });
            }

            const existente = await Usuario.findOne({ email });

            if (existente) {
                return done(null, false, {
                    message: 'La cuenta ya existe'
                });
            }

            usuario = await Usuario.create({
                nombre: profile.displayName || 'Usuario Facebook',
                email,
                password: require('crypto').randomBytes(24).toString('hex'),
                facebookId: profile.id,
                verificado: true
            });

            return done(null, usuario);

        } catch (error) {
            return done(error);
        }
    }));
}

module.exports = passport;