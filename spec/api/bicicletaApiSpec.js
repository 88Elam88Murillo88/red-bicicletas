const app = require('../../app');
const Bicicleta = require('../../models/bicicleta');

describe('API REST de bicicletas', () => {

  let server;
  let url;

  beforeAll((done) => {
    server = app.listen(0, '127.0.0.1', () => {
      url = `http://127.0.0.1:${server.address().port}/api/bicicletas`;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  beforeEach(() => {
    Bicicleta.allBicis = [];

    Bicicleta.add(new Bicicleta(
      1, 'Rojo', 'Urbana', [14.0818, -87.2068]
    ));
  });

  it('GET debe listar las bicicletas', async () => {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    expect(respuesta.status).toBe(200);
    expect(datos.bicicletas.length).toBe(1);
  });

  it('GET debe consultar una bicicleta', async () => {
    const respuesta = await fetch(`${url}/1`);
    const bici = await respuesta.json();

    expect(respuesta.status).toBe(200);
    expect(bici.id).toBe(1);
  });

  it('POST debe crear una bicicleta', async () => {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: 2,
        color: 'Morado',
        modelo: 'Montaña',
        ubicacion: [14.0885, -87.1985]
      })
    });

    expect(respuesta.status).toBe(201);
    expect(Bicicleta.allBicis.length).toBe(2);
  });

  it('PUT debe actualizar una bicicleta', async () => {
    const respuesta = await fetch(`${url}/1`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        color: 'Naranja',
        modelo: 'Deportiva',
        ubicacion: [14.0950, -87.1900]
      })
    });

    expect(respuesta.status).toBe(200);
    expect(Bicicleta.findById(1).color).toBe('Naranja');
  });

  it('DELETE debe eliminar una bicicleta', async () => {
    const respuesta = await fetch(`${url}/1`, {
      method: 'DELETE'
    });

    expect(respuesta.status).toBe(204);
    expect(Bicicleta.allBicis.length).toBe(0);
  });

  it('GET debe devolver 404 si no existe', async () => {
    const respuesta = await fetch(`${url}/999`);

    expect(respuesta.status).toBe(404);
  });

  it('POST debe rechazar un ID duplicado', async () => {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: 1,
        color: 'Negro',
        modelo: 'Montaña',
        ubicacion: [14.0912, -87.2012]
      })
    });

    expect(respuesta.status).toBe(409);
  });

  it('POST debe rechazar datos incorrectos', async () => {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: 2,
        color: '',
        modelo: 'Urbana',
        ubicacion: [100, -87.2012]
      })
    });

    expect(respuesta.status).toBe(400);
  });

});