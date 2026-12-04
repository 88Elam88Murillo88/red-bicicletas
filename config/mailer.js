const nodemailer = require('nodemailer');

async function enviarCorreo(email, asunto, mensaje) {
    const simulado = !process.env.SMTP_HOST;

    if (simulado && process.env.NODE_ENV === 'production') {
        throw new Error('SMTP no configurado');
    }

    const transporter = nodemailer.createTransport(
        simulado
            ? { jsonTransport: true }
            : {
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT || 587),
                secure: process.env.SMTP_PORT === '465',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            }
    );

    await transporter.sendMail({
        from: process.env.SMTP_FROM || 'red@example.com',
        to: email,
        subject: asunto,
        text: mensaje
    });

    if (simulado) {
        console.log('\n--- CORREO SIMULADO ---');
        console.log('Para:', email);
        console.log('Asunto:', asunto);
        console.log(mensaje);
        console.log('-----------------------\n');
    }
}

module.exports = enviarCorreo;