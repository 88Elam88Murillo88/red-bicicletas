const mongoose = require('mongoose');

async function conectarDB() {
    const uri = process.env.MONGODB_URI ||
        'mongodb://127.0.0.1:27017/red_bicicletas';

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
    });

    console.log('MongoDB conectado correctamente');
}

module.exports = conectarDB;