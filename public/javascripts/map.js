const map = L.map('main_map').setView([14.0818, -87.2068], 14);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

async function cargarBicicletas() {
  try {
    const respuesta = await fetch('/api/bicicletas', {
      cache: 'no-store'
    });

    if (!respuesta.ok) {
      throw new Error('No se pudieron cargar las bicicletas');
    }

    const datos = await respuesta.json();
    const marcadores = [];

    datos.bicicletas.forEach(bici => {
      const contenido = document.createElement('div');

      contenido.textContent =
        `Bicicleta ${bici.id} - ${bici.color} - ${bici.modelo}`;

      const marcador = L.marker(bici.ubicacion)
        .addTo(map)
        .bindPopup(contenido);

      marcadores.push(marcador);
    });

    if (marcadores.length > 0) {
      const grupo = L.featureGroup(marcadores);
      map.fitBounds(grupo.getBounds(), {
        padding: [40, 40],
        maxZoom: 14
      });
    }
  } catch (error) {
    console.error(error);
    document.getElementById('map_status').textContent =
      'No se pudieron cargar las bicicletas.';
  }
}

cargarBicicletas();
