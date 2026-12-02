# Red de Bicicletas

Proyecto del curso Desarrollo del lado servidor:
NodeJS, Express y MongoDB.

Aplicación web para la gestión y localización de bicicletas mediante un mapa interactivo.

## Tecnologías utilizadas

- Node.js 24
- Express 5
- Pug 3
- JavaScript
- HTML y CSS
- Bootstrap 5
- Leaflet
- OpenStreetMap
- Nodemon
- Git y GitHub
- Postman

## Funcionalidades

- Visualización de bicicletas en un mapa interactivo.
- Registro de bicicletas.
- Consulta de bicicletas.
- Edición y eliminación de bicicletas.
- Validación de datos.
- API REST.
- Integración del mapa con la API.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/88Elam88Murillo88/red-bicicletas.git
cd red-bicicletas
npm install
```

## API REST

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | /api/bicicletas | Listar bicicletas |
| GET | /api/bicicletas/:id | Consultar bicicleta |
| POST | /api/bicicletas | Crear bicicleta |
| PUT | /api/bicicletas/:id | Actualizar bicicleta |
| DELETE | /api/bicicletas/:id | Eliminar bicicleta |

### Ejemplo de una bicicleta

```json
{
  "id": 3,
  "color": "Morado",
  "modelo": "Lago",
  "ubicacion": [14.0950, -87.1900]
}
```

## Pruebas

La colección de Postman se encuentra en la carpeta `postman`.

Se realizaron pruebas manuales de las operaciones CRUD y de los siguientes códigos HTTP:

- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 404 Not Found
- 409 Conflict
