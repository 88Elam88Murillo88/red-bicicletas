
require('dotenv').config();

const mongoose = require('mongoose');
const dns = require('node:dns').promises;

async function conectarDB() {
    const uri = process.env.MONGO_URI ||
        process.env.MONGODB_URI;

    if (process.env.NODE_ENV === 'production' && !uri) {
        throw new Error('MONGO_URI no configurado');
    }

    const conexion = uri ||
        'mongodb://127.0.0.1:27017/red_bicicletas';

    if (conexion.startsWith('mongodb+srv://') &&
        process.env.MONGO_DNS_SERVERS) {
        dns.setServers(
            process.env.MONGO_DNS_SERVERS
                .split(',')
                .map(servidor => servidor.trim())
        );
    }

    await mongoose.connect(conexion, {
        serverSelectionTimeoutMS: 10000
    });

    console.log('MongoDB conectado correctamente');
    console.log('Servidor:', mongoose.connection.host);
    console.log('Base de datos:', mongoose.connection.name);
}

module.exports = conectarDB;
