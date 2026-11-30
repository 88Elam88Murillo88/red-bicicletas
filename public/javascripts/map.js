const map = L.map('main_map').setView([14.0818, -87.2068], 14);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

L.marker([14.0818, -87.2068])
  .addTo(map)
  .bindPopup('Bicicleta 1');

L.marker([14.0885, -87.1985])
  .addTo(map)
  .bindPopup('Bicicleta 2');
