const mongoose = require('mongoose');
const Usuario = require('../../models/usuario');

describe('Modelo Usuario', () => {

    const datos = {
        nombre: 'Usuario de prueba',
        email: 'prueba@example.com',
        password: 'Prueba12345'
    };

    beforeAll(async () => {
        await mongoose.connect(
            'mongodb://127.0.0.1:27017/red_bicicletas_auth_test'
        );

        await Usuario.init();
    });

    beforeEach(async () => {
        await Usuario.deleteMany({});
    });

    afterAll(async () => {
        await mongoose.disconnect();
    });

    it('debe crear un usuario', async () => {
        const usuario = await Usuario.create(datos);

        expect(usuario.nombre).toBe(datos.nombre);
        expect(usuario.email).toBe(datos.email);
        expect(usuario.verificado).toBeFalse();
    });

    it('debe proteger la contraseña', async () => {
        const usuario = await Usuario.create(datos);

        expect(usuario.password).not.toBe(datos.password);
    });

    it('debe validar una contraseña correcta', async () => {
        const usuario = await Usuario.create(datos);

        expect(
            await usuario.validPassword(datos.password)
        ).toBeTrue();
    });

    it('debe rechazar una contraseña incorrecta', async () => {
        const usuario = await Usuario.create(datos);

        expect(
            await usuario.validPassword('Incorrecta123')
        ).toBeFalse();
    });

    it('debe rechazar emails duplicados', async () => {
        await Usuario.create(datos);

        await expectAsync(
            Usuario.create(datos)
        ).toBeRejected();
    });
});