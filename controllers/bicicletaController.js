const Bicicleta = require('../models/bicicleta');

function obtenerDatos(body = {}) {
  return {
    id: Number(body.id),
    color: String(body.color || '').trim(),
    modelo: String(body.modelo || '').trim(),
    ubicacion: [
      Number(body.latitud ?? NaN),
      Number(body.longitud ?? NaN)
    ]
  };
}

function validar(bici, body) {
  return Number.isSafeInteger(bici.id) &&
    bici.id > 0 &&
    bici.color !== '' &&
    bici.modelo !== '' &&
    String(body.latitud ?? '').trim() !== '' &&
    String(body.longitud ?? '').trim() !== '' &&
    Number.isFinite(bici.ubicacion[0]) &&
    Number.isFinite(bici.ubicacion[1]) &&
    Math.abs(bici.ubicacion[0]) <= 90 &&
    Math.abs(bici.ubicacion[1]) <= 180;
}

exports.index = (req, res) => {
  res.render('bicicletas/index', {
    title: 'Bicicletas',
    bicis: Bicicleta.allBicis
  });
};

exports.createGet = (req, res) => {
  res.render('bicicletas/formulario', {
    title: 'Agregar bicicleta',
    bici: { ubicacion: ['', ''] },
    accion: '/bicicletas/create',
    editando: false
  });
};

exports.createPost = (req, res) => {
  const body = req.body || {};
  const bici = obtenerDatos(body);

  if (!validar(bici, body) || Bicicleta.findById(bici.id)) {
    return res.status(400).render('bicicletas/formulario', {
      title: 'Agregar bicicleta',
      bici,
      accion: '/bicicletas/create',
      editando: false,
      error: 'Datos incorrectos o ID duplicado.'
    });
  }

  Bicicleta.add(new Bicicleta(
    bici.id, bici.color, bici.modelo, bici.ubicacion
  ));

  res.redirect('/bicicletas');
};

exports.updateGet = (req, res, next) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) return next(require('http-errors')(404));

  res.render('bicicletas/formulario', {
    title: 'Editar bicicleta',
    bici,
    accion: `/bicicletas/${bici.id}/update`,
    editando: true
  });
};

exports.updatePost = (req, res, next) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) return next(require('http-errors')(404));

  const body = req.body || {};
  const datos = obtenerDatos({ ...body, id: bici.id });

  if (!validar(datos, body)) {
    return res.status(400).render('bicicletas/formulario', {
      title: 'Editar bicicleta',
      bici: datos,
      accion: `/bicicletas/${bici.id}/update`,
      editando: true,
      error: 'Revisa los datos ingresados.'
    });
  }

  bici.color = datos.color;
  bici.modelo = datos.modelo;
  bici.ubicacion = datos.ubicacion;

  res.redirect('/bicicletas');
};

exports.deletePost = (req, res, next) => {
  const bici = Bicicleta.findById(req.params.id);

  if (!bici) return next(require('http-errors')(404));

  Bicicleta.removeById(bici.id);
  res.redirect('/bicicletas');
};
