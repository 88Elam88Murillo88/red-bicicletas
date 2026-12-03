const mongoose = require('mongoose');
const conectarDB = require('../config/database');
const Bicicleta = require('../models/bicicletaMongo');

async function cargarDatos() {
    try {
        await conectarDB();
        await Bicicleta.init();

        const bicicletas = [
            {
                id: 1,
                color: 'Rojo',
                modelo: 'Urbana',
                ubicacion: [14.0818, -87.2068]
            },
            {
                id: 2,
                color: 'Azul',
                modelo: 'Montaña',
                ubicacion: [14.0885, -87.1985]
            }
        ];

        for (const bici of bicicletas) {
            await Bicicleta.updateOne(
                { id: bici.id },
                { $setOnInsert: bici },
                { upsert: true, runValidators: true }
            );
        }

        console.log('Bicicletas iniciales registradas');

        console.log(await Bicicleta.find().lean());

    } catch (error) {
        console.error(error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

cargarDatos();