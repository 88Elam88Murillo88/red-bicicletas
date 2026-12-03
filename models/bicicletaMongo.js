const mongoose = require('mongoose');

const bicicletaSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
        min: 1,
        validate: Number.isInteger
    },
    color: {
        type: String,
        required: true,
        trim: true
    },
    modelo: {
        type: String,
        required: true,
        trim: true
    },
    ubicacion: {
        type: [Number],
        required: true,
        validate: {
            validator: function (valor) {
                return valor.length === 2 &&
                    valor.every(Number.isFinite) &&
                    valor[0] >= -90 &&
                    valor[0] <= 90 &&
                    valor[1] >= -180 &&
                    valor[1] <= 180;
            },
            message: 'Ubicación incorrecta'
        }
    }
}, {
    collection: 'bicicletas',
    versionKey: false,
    id: false
});

module.exports = mongoose.model(
    'BicicletaMongo',
    bicicletaSchema
);