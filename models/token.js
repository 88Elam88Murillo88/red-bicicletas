const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
    _userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Usuario'
    },
    token: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        required: true,
        default: Date.now,
        expires: 43200
    }
}, {
    collection: 'tokens',
    versionKey: false
});

module.exports = mongoose.model('Token', tokenSchema);