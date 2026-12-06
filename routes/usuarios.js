const express = require('express');
const router = express.Router();
const controller = require('../controllers/usuarioController');
const passport = require('../config/passport');

router.get('/create', controller.create_get);
router.post('/create', controller.create);

router.get('/confirmacion/:token',
    controller.confirmacion_get);

router.post('/confirmacion/:token',
    controller.confirmacion);

router.get('/login', controller.login_get);
router.post('/login', controller.login);

router.post('/logout', controller.logout);


if (process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL) {

    router.get('/google',
        passport.authenticate('google', {
            scope: ['openid', 'profile', 'email']
        })
    );

    router.get('/google/callback',
        passport.authenticate('google', {
            failureRedirect: '/usuarios/login',
            successRedirect: '/'
        })
    );
}

if (
    process.env.FACEBOOK_APP_ID &&
    process.env.FACEBOOK_APP_SECRET &&
    process.env.FACEBOOK_CALLBACK_URL
) {
    router.get('/facebook',
        passport.authenticate('facebook', {
            scope: ['email', 'public_profile']
        })
    );

    router.get('/facebook/callback',
        passport.authenticate('facebook', {
            failureRedirect: '/usuarios/login',
            successRedirect: '/'
        })
    );
}

module.exports = router;