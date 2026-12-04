const mongoose = require('mongoose');
const http = require('http');
const app = require('../../app');
const Bicicleta = require('../../models/bicicletaMongo');
const Usuario = require('../../models/usuario');

describe('API REST de bicicletas con JWT', () => {

    let server;
    let url;
    let token;

    const credenciales = {
        email: 'jwt@example.com',
        password: 'PruebaJWT2026!'
    };

    const bicicleta = {
        id: 1,
        color: 'Rojo',
        modelo: 'Urbana',
        ubicacion: [14.0818, -87.2068]
    };

    async function solicitud(metodo, ruta, datos, jwt = token) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (jwt) {
            headers.Authorization = `Bearer ${jwt}`;
        }

        const respuesta = await fetch(url + ruta, {
            method: metodo,
            headers,
            body: datos ? JSON.stringify(datos) : undefined
        });

        return {
            status: respuesta.status,
            body: respuesta.status === 204
                ? null
                : await respuesta.json()
        };
    }

    beforeAll(async () => {
        await mongoose.connect(
            'mongodb://127.0.0.1:27017/red_bicicletas_jwt_test'
        );

        await Usuario.createIndexes();
        await Bicicleta.createIndexes();

        server = http.createServer(app);

        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(0, '127.0.0.1', resolve);
        });

        url = `http://127.0.0.1:${server.address().port}`;
    }, 15000);

    beforeEach(async () => {
        await Bicicleta.deleteMany({});
        await Usuario.deleteMany({});

        await Usuario.create({
            nombre: 'Usuario JWT',
            ...credenciales,
            verificado: true
        });

        await Bicicleta.create(bicicleta);

        const respuesta = await solicitud(
            'POST',
            '/api/auth/login',
            credenciales,
            null
        );

        if (respuesta.status !== 200 || !respuesta.body.token) {
            throw new Error('No se pudo obtener el JWT de prueba');
        }

        token = respuesta.body.token;
    });

    afterAll(async () => {
        try {
            if (server) {
                await new Promise(resolve => server.close(resolve));
            }
        } finally {
            await mongoose.disconnect();
        }
    });

    it('debe generar un JWT con credenciales correctas', async () => {
        const respuesta = await solicitud(
            'POST', '/api/auth/login', credenciales, null
        );

        expect(respuesta.status).toBe(200);
        expect(typeof respuesta.body.token).toBe('string');
    });

    it('debe rechazar una contraseña incorrecta', async () => {
        const respuesta = await solicitud(
            'POST', '/api/auth/login', {
                ...credenciales,
                password: 'Incorrecta123'
            }, null
        );

        expect(respuesta.status).toBe(401);
    });

    it('debe rechazar usuarios no verificados', async () => {
        await Usuario.updateOne(
            { email: credenciales.email },
            { verificado: false }
        );

        const respuesta = await solicitud(
            'POST', '/api/auth/login', credenciales, null
        );

        expect(respuesta.status).toBe(403);
    });

    it('GET debe listar bicicletas sin token', async () => {
        const respuesta = await solicitud(
            'GET', '/api/bicicletas', undefined, null
        );

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.bicicletas.length).toBe(1);
    });

    it('GET debe consultar una bicicleta', async () => {
        const respuesta = await solicitud(
            'GET', '/api/bicicletas/1'
        );

        expect(respuesta.status).toBe(200);
    });

    it('POST debe crear una bicicleta con JWT', async () => {
        const respuesta = await solicitud(
            'POST', '/api/bicicletas', {
                ...bicicleta,
                id: 2
            }
        );

        expect(respuesta.status).toBe(201);
        expect(await Bicicleta.countDocuments()).toBe(2);
    });

    it('PUT debe actualizar una bicicleta con JWT', async () => {
        const respuesta = await solicitud(
            'PUT', '/api/bicicletas/1', {
                ...bicicleta,
                color: 'Azul'
            }
        );

        expect(respuesta.status).toBe(200);

        const actualizada = await Bicicleta.findOne({ id: 1 });

        expect(actualizada.color).toBe('Azul');
    });

    it('DELETE debe eliminar una bicicleta con JWT', async () => {
        const respuesta = await solicitud(
            'DELETE', '/api/bicicletas/1'
        );

        expect(respuesta.status).toBe(204);
        expect(await Bicicleta.countDocuments()).toBe(0);
    });

    it('GET debe rechazar un ID inexistente', async () => {
        const respuesta = await solicitud(
            'GET', '/api/bicicletas/999'
        );

        expect(respuesta.status).toBe(404);
    });

    it('POST debe rechazar un ID duplicado', async () => {
        const respuesta = await solicitud(
            'POST', '/api/bicicletas', bicicleta
        );

        expect(respuesta.status).toBe(409);
    });

    it('POST debe rechazar datos incorrectos', async () => {
        const respuesta = await solicitud(
            'POST', '/api/bicicletas', {
                ...bicicleta,
                id: 2,
                color: '',
                ubicacion: [100, -87.2012]
            }
        );

        expect(respuesta.status).toBe(400);
    });

    it('POST debe rechazar solicitudes sin JWT', async () => {
        const respuesta = await solicitud(
            'POST', '/api/bicicletas', {
                ...bicicleta,
                id: 2
            }, null
        );

        expect(respuesta.status).toBe(401);
    });

    it('PUT debe rechazar solicitudes sin JWT', async () => {
        const respuesta = await solicitud(
            'PUT', '/api/bicicletas/1', bicicleta, null
        );

        expect(respuesta.status).toBe(401);
    });

    it('DELETE debe rechazar solicitudes sin JWT', async () => {
        const respuesta = await solicitud(
            'DELETE', '/api/bicicletas/1', undefined, null
        );

        expect(respuesta.status).toBe(401);
    });

    it('debe rechazar un JWT inválido', async () => {
        const respuesta = await solicitud(
            'POST', '/api/bicicletas', {
                ...bicicleta,
                id: 2
            }, 'token-invalido'
        );

        expect(respuesta.status).toBe(401);
    });

});