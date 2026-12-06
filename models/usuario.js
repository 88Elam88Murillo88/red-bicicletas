const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        trim: true,
        required: [true, 'El nombre es obligatorio']
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        unique: true,
        required: [true, 'El email es obligatorio'],
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Ingrese un email válido'
        ]
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria'],
        minlength: [8, 'Mínimo 8 caracteres'],
        select: false,
        validate: {
            validator: valor => Buffer.byteLength(valor, 'utf8') <= 72,
            message: 'La contraseña supera los 72 bytes'
        }
    },
    passwordResetToken: {
        type: String,
        select: false
    },
    passwordResetTokenExpires: {
        type: Date,
        select: false
    },
    verificado: {
        type: Boolean,
        default: false
    }
}, {
    collection: 'usuarios',
    timestamps: true,
    versionKey: false
});

usuarioSchema.pre('save', async function () {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
});

usuarioSchema.methods.validPassword = async function (password) {
    if (typeof password !== 'string' ||
        Buffer.byteLength(password, 'utf8') > 72 ||
        !this.password) {
        return false;
    }

    return bcrypt.compare(password, this.password);
};

usuarioSchema.set('toJSON', {
    transform: function (doc, ret) {
        delete ret.password;
        delete ret.passwordResetToken;
        delete ret.passwordResetTokenExpires;
        return ret;
    }
});

usuarioSchema.add({
    googleId: {
        type: String,
        unique: true,
        sparse: true
    }
});

usuarioSchema.add({
    facebookId: {
        type: String,
        unique: true,
        sparse: true
    }
});

module.exports = mongoose.model('Usuario', usuarioSchema);