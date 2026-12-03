const mongoose = require('mongoose');
const Bicicleta = require('../../models/bicicletaMongo');

describe('Modelo Bicicleta con persistencia', () => {

    const datos = {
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
    });

    beforeEach(async () => {
        await Bicicleta.deleteMany({});
    });

    afterAll(async () => {
        await mongoose.disconnect();
    });

    it('debe guardar una bicicleta en MongoDB', async () => {
        await Bicicleta.create(datos);

        expect(await Bicicleta.countDocuments()).toBe(1);
    });

    it('debe consultar una bicicleta almacenada', async () => {
        await Bicicleta.create(datos);

        const bici = await Bicicleta.findOne({ id: 1 });

        expect(bici.color).toBe('Rojo');
        expect(bici.modelo).toBe('Urbana');
    });

    it('debe actualizar una bicicleta almacenada', async () => {
        await Bicicleta.create(datos);

        await Bicicleta.updateOne(
            { id: 1 },
            { color: 'Azul' }
        );

        const bici = await Bicicleta.findOne({ id: 1 });

        expect(bici.color).toBe('Azul');
    });

    it('debe eliminar una bicicleta almacenada', async () => {
        await Bicicleta.create(datos);

        await Bicicleta.deleteOne({ id: 1 });

        expect(await Bicicleta.countDocuments()).toBe(0);
    });
});