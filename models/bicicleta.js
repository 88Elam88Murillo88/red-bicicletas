class Bicicleta {
  constructor(id, color, modelo, ubicacion) {
    this.id = id;
    this.color = color;
    this.modelo = modelo;
    this.ubicacion = ubicacion;
  }

  static add(bicicleta) {
    this.allBicis.push(bicicleta);
  }

  static findById(id) {
    return this.allBicis.find(bici => bici.id === Number(id));
  }

  static removeById(id) {
    const index = this.allBicis.findIndex(bici => bici.id === Number(id));

    if (index !== -1) {
      this.allBicis.splice(index, 1);
    }
  }
}

Bicicleta.allBicis = [];

Bicicleta.add(new Bicicleta(1, 'Rojo', 'Urbana', [14.0818, -87.2068]));
Bicicleta.add(new Bicicleta(2, 'Azul', 'Montaña', [14.0885, -87.1985]));

module.exports = Bicicleta;
