const mongoose = require('mongoose');
const app = require('../../app');
const Bicicleta = require('../../models/bicicletaMongo');

describe('API REST de bicicletas con MongoDB', () => {
    let server;
    let url;

    const bicicleta = {
        id: 1,
        color: 'Rojo',
        modelo: 'Urbana',
        ubicacion: [14.0818, -87.2068]
    };

    beforeAll(async () => {
        await mongoose.connect(
            'mongodb://127.0.0.1:27017/red_bicicletas_test'
        );

        await Bicicleta.init();

        await new Promise(resolve => {
            server = app.listen(0, '127.0.0.1', resolve);
        });

        url = `http://127.0.0.1:${server.address().port}/api/bicicletas`;
    });

    beforeEach(async () => {
        await Bicicleta.deleteMany({});
        await Bicicleta.create(bicicleta);
    });

    afterAll(async () => {
        if (server) {
            await new Promise(resolve => {
                server.close(resolve);
                server.closeAllConnections();
            });
        }

        await mongoose.disconnect();
    });

    async function solicitud(metodo, ruta = '', datos) {
        const respuesta = await fetch(url + ruta, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Connection': 'close'
            },
            body: datos === undefined
                ? undefined
                : JSON.stringify(datos)
        });

        const texto = await respuesta.text();

        return {
            status: respuesta.status,
            body: texto ? JSON.parse(texto) : null
        };
    }

    it('GET debe listar las bicicletas', async () => {
        const respuesta = await solicitud('GET');

        expect(respuesta.status).toBe(200);
        expect(respuesta.body.bicicletas.length).toBe(1);
    });

    it('GET debe consultar una bicicleta', async () => {
        const respuesta = await solicitud('GET', '/1');

        expect(respuesta.status).toBe(200);
    });

    it('POST debe crear una bicicleta', async () => {
        const respuesta = await solicitud('POST', '', {
            ...bicicleta,
            id: 2,
            color: 'Azul'
        });

        expect(respuesta.status).toBe(201);
        expect(await Bicicleta.countDocuments()).toBe(2);
    });

    it('PUT debe actualizar una bicicleta', async () => {
        const respuesta = await solicitud('PUT', '/1', {
            ...bicicleta,
            color: 'Verde'
        });

        expect(respuesta.status).toBe(200);

        const resultado = await Bicicleta.findOne({ id: 1 });

        expect(resultado.color).toBe('Verde');
    });

    it('DELETE debe eliminar una bicicleta', async () => {
        const respuesta = await solicitud('DELETE', '/1');

        expect(respuesta.status).toBe(204);
        expect(await Bicicleta.countDocuments()).toBe(0);
    });

    it('GET debe rechazar un ID inexistente', async () => {
        const respuesta = await solicitud('GET', '/999');

        expect(respuesta.status).toBe(404);
    });

    it('POST debe rechazar un ID duplicado', async () => {
        const respuesta = await solicitud(
            'POST', '', bicicleta
        );

        expect(respuesta.status).toBe(409);
    });

    it('POST debe rechazar datos incorrectos', async () => {
        const respuesta = await solicitud('POST', '', {
            ...bicicleta,
            id: 2,
            color: '',
            ubicacion: [100, -87.2012]
        });

        expect(respuesta.status).toBe(400);
    });
});