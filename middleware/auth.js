exports.requiereLogin = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }

    res.redirect('/usuarios/login');
};