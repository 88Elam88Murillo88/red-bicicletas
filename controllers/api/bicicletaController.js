const Bicicleta = require('../../models/bicicletaMongo');

function datosValidos(datos) {
  return datos &&
    typeof datos.color === 'string' &&
    datos.color.trim() !== '' &&
    typeof datos.modelo === 'string' &&
    datos.modelo.trim() !== '' &&
    Array.isArray(datos.ubicacion) &&
    datos.ubicacion.length === 2 &&
    datos.ubicacion.every(Number.isFinite) &&
    Math.abs(datos.ubicacion[0]) <= 90 &&
    Math.abs(datos.ubicacion[1]) <= 180;
}

function manejarError(error, res) {
  if (error.code === 11000) {
    return res.status(409).json({
      error: 'El ID ya existe'
    });
  }

  if (error.name === 'ValidationError' ||
      error.name === 'CastError') {
    return res.status(400).json({
      error: 'Datos incorrectos'
    });
  }

  console.error(error);

  return res.status(500).json({
    error: 'Error interno del servidor'
  });
}

exports.list = async (req, res) => {
  try {
    const bicicletas = await Bicicleta
      .find({}, '-_id')
      .sort({ id: 1 })
      .lean();

    res.status(200).json({ bicicletas });
  } catch (error) {
    manejarError(error, res);
  }
};

exports.show = async (req, res) => {
  try {
    const bici = await Bicicleta
      .findOne({ id: Number(req.params.id) }, '-_id')
      .lean();

    if (!bici) {
      return res.status(404).json({
        error: 'Bicicleta no encontrada'
      });
    }

    res.status(200).json(bici);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.create = async (req, res) => {
  try {
    const { id, color, modelo, ubicacion } = req.body;

    if (!Number.isInteger(id) || id <= 0 ||
        !datosValidos(req.body)) {
      return res.status(400).json({
        error: 'Datos incorrectos'
      });
    }

    const bici = await Bicicleta.create({
      id,
      color,
      modelo,
      ubicacion
    });

    const resultado = bici.toObject();
    delete resultado._id;

    res.status(201).json(resultado);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.update = async (req, res) => {
  try {
    if (!datosValidos(req.body)) {
      return res.status(400).json({
        error: 'Datos incorrectos'
      });
    }

    const { color, modelo, ubicacion } = req.body;

    const bici = await Bicicleta.findOneAndUpdate(
      { id: Number(req.params.id) },
      { color, modelo, ubicacion },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-_id').lean();

    if (!bici) {
      return res.status(404).json({
        error: 'Bicicleta no encontrada'
      });
    }

    res.status(200).json(bici);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.remove = async (req, res) => {
  try {
    const bici = await Bicicleta.findOneAndDelete({
      id: Number(req.params.id)
    });

    if (!bici) {
      return res.status(404).json({
        error: 'Bicicleta no encontrada'
      });
    }

    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
};