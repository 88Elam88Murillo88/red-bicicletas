const Bicicleta = require('../../models/bicicleta');

describe('Modelo Bicicleta', () => {

  beforeEach(() => {
    Bicicleta.allBicis = [];
  });

  it('debe comenzar con una coleccion vacia', () => {
    expect(Bicicleta.allBicis.length).toBe(0);
  });

  it('debe agregar una bicicleta', () => {
    const bici = new Bicicleta(
      1, 'Rojo', 'Urbana', [14.0818, -87.2068]
    );

    Bicicleta.add(bici);

    expect(Bicicleta.allBicis.length).toBe(1);
    expect(Bicicleta.allBicis[0]).toBe(bici);
  });

  it('debe buscar una bicicleta por su ID', () => {
    const bici = new Bicicleta(
      1, 'Azul', 'Montaña', [14.0885, -87.1985]
    );

    Bicicleta.add(bici);

    const resultado = Bicicleta.findById(1);

    expect(resultado.id).toBe(1);
    expect(resultado.color).toBe('Azul');
    expect(resultado.modelo).toBe('Montaña');
  });

  it('debe eliminar una bicicleta por su ID', () => {
    const bici = new Bicicleta(
      1, 'Rojo', 'Urbana', [14.0818, -87.2068]
    );

    Bicicleta.add(bici);
    Bicicleta.removeById(1);

    expect(Bicicleta.allBicis.length).toBe(0);
  });

  it('no debe encontrar una bicicleta inexistente', () => {
    expect(Bicicleta.findById(999)).toBeUndefined();
  });

});