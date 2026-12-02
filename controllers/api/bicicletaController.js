const Bicicleta = require('../../models/bicicleta');

function datosValidos(body) {
  return body &&
    typeof body.color === 'string' &&
    body.color.trim() !== '' &&
    typeof body.modelo === 'string' &&
    body.modelo.trim() !== '' &&
    Array.isArray(body.ubicacion) &&
    body.ubicacion.length === 2 &&
    body.ubicacion.every(Number.isFinite) &&
    Math.abs(body.ubicacion[0]) <= 90 &&
    Math.abs(body.ubicacion[1]) <= 180;
}

exports.list = (req, res) => {
  res.json({ bicicletas: Bicicleta.allBicis });
};

exports.show = (req, res) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) {
    return res.status(404).json({
      error: 'Bicicleta no encontrada'
    });
  }

  res.json(bici);
};

exports.create = (req, res) => {
  const body = req.body || {};

  if (!Number.isSafeInteger(body.id) ||
      body.id <= 0 || !datosValidos(body)) {
    return res.status(400).json({
      error: 'Datos incorrectos'
    });
  }

  if (Bicicleta.findById(body.id)) {
    return res.status(409).json({
      error: 'El ID ya existe'
    });
  }

  const bici = new Bicicleta(
    body.id,
    body.color.trim(),
    body.modelo.trim(),
    body.ubicacion
  );

  Bicicleta.add(bici);
  res.status(201).json(bici);
};

exports.update = (req, res) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) {
    return res.status(404).json({
      error: 'Bicicleta no encontrada'
    });
  }

  const body = req.body || {};

  if (!datosValidos(body)) {
    return res.status(400).json({
      error: 'Datos incorrectos'
    });
  }

  bici.color = body.color.trim();
  bici.modelo = body.modelo.trim();
  bici.ubicacion = body.ubicacion;

  res.json(bici);
};

exports.remove = (req, res) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) {
    return res.status(404).json({
      error: 'Bicicleta no encontrada'
    });
  }

  Bicicleta.removeById(bici.id);
  res.status(204).end();
};
