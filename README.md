# AdoptMe API - Backend III

Proyecto final de Backend III: API de adopcion de mascotas desarrollada con Express y MongoDB, documentada con Swagger, testeada con Mocha/Chai/Supertest y dockerizada.

## Repositorio

`https://github.com/Joaquin-Spero/adoptme-backend-3`

## Imagen publica en Docker Hub

`https://hub.docker.com/r/sperojoaquin/adoptme-backend-3`

Imagen:

```bash
docker pull sperojoaquin/adoptme-backend-3:latest
```

La imagen es publica y se puede descargar sin autenticacion.

## Tecnologias

- Node.js 24
- Express 4
- MongoDB + Mongoose
- Swagger (swagger-jsdoc + swagger-ui-express)
- Mocha + Chai + Supertest
- Bcrypt + JWT
- Docker + Docker Compose
- Winston

## Requisitos

- Docker Desktop (recomendado para levantar API + MongoDB)
- Node.js 24 y npm (si se ejecuta sin Docker)
- Git

## Variables de entorno

Copiar `.env.example` a `.env` y completar:

| Variable | Descripcion | Ejemplo |
|---|---|---|
| `PORT` | Puerto HTTP de la API | `8080` |
| `MONGO_URI` | Cadena de conexion a MongoDB | `mongodb://localhost:27018/AdoptMe` |
| `MODE` | Modo de la aplicacion (`dev`, `test`, `prod`) | `dev` |
| `JWT_SECRET` | Secreto para firmar los JWT | `un-secreto-largo-y-aleatorio` |

El archivo `.env` **no se sube al repositorio**. Solo se versiona `.env.example`.

## Ejecutar con Docker Compose (recomendado)

Levanta la API y MongoDB juntos:

```bash
docker compose up --build
```

Servicios:

- API: `http://localhost:8080`
- Swagger: `http://localhost:8080/api/docs`
- Healthcheck: `http://localhost:8080/health`
- MongoDB: `localhost:27018` (desde el host)

Para detener:

```bash
docker compose down
```

Para detener y borrar los datos de MongoDB:

```bash
docker compose down -v
```

## Ejecutar la imagen publicada

```bash
docker run --rm -p 8080:8080 \
  -e MONGO_URI="mongodb://host.docker.internal:27018/AdoptMe" \
  -e JWT_SECRET="un-secreto-largo-y-aleatorio" \
  sperojoaquin/adoptme-backend-3:latest
```

Si MongoDB tambien corre en Docker, usar una red compartida o el `docker-compose.yml` del proyecto.

## Construir la imagen localmente

```bash
docker build -t sperojoaquin/adoptme-backend-3:latest .
docker run --rm -p 8080:8080 \
  -e MONGO_URI="mongodb://host.docker.internal:27018/AdoptMe" \
  -e JWT_SECRET="un-secreto-largo-y-aleatorio" \
  sperojoaquin/adoptme-backend-3:latest
```

## Ejecutar sin Docker

1. Tener MongoDB disponible en `MONGO_URI`.
2. Instalar dependencias:

```bash
npm ci
```

3. Iniciar la API:

```bash
npm start
```

Modo desarrollo con recarga:

```bash
npm run start:dev
```

## Tests

Los tests usan Mocha, Chai y Supertest. La base de test se limpia automaticamente y debe contener `test` en el nombre. Si no existe `.env.test`, se usa el `MONGO_URI` de `.env` agregando el sufijo `_test` al nombre de la base.

1. Levantar MongoDB:

```bash
docker compose up -d mongo
```

2. Ejecutar todos los tests:

```bash
npm test
```

3. Ejecutar solo unitarios o integracion:

```bash
npm run test:unit
npm run test:integration
```

Cobertura:

```bash
npm run test:coverage
```

Tests incluidos:

- Unitarios: utilidades bcrypt y DAO de usuarios.
- Integracion: `pets.router.js`, `sessions.router.js`, `mocks.router.js` y todos los endpoints de `adoption.router.js`.

## Swagger

Documentacion interactiva:

```text
http://localhost:8080/api/docs
```

Incluye el modulo completo de Users: listar, obtener por ID, actualizar y eliminar, con esquemas, request bodies y respuestas de exito y error.

## Endpoints principales

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `/api/users` | Lista usuarios |
| GET | `/api/users/:uid` | Obtiene un usuario |
| PUT | `/api/users/:uid` | Actualiza un usuario |
| DELETE | `/api/users/:uid` | Elimina un usuario |
| GET | `/api/pets` | Lista mascotas |
| POST | `/api/pets` | Crea una mascota |
| POST | `/api/pets/withimage` | Crea una mascota con imagen |
| PUT | `/api/pets/:pid` | Actualiza una mascota |
| DELETE | `/api/pets/:pid` | Elimina una mascota |
| GET | `/api/adoptions` | Lista adopciones |
| GET | `/api/adoptions/:aid` | Obtiene una adopcion |
| POST | `/api/adoptions/:uid/:pid` | Crea una adopcion |
| POST | `/api/sessions/register` | Registra un usuario |
| POST | `/api/sessions/login` | Inicia sesion |
| GET | `/api/sessions/current` | Usuario autenticado por cookie |

### Endpoints de mocks (Entrega NÂ°1)

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `/api/mocks/mockingpets` | Genera 50 mascotas por defecto (`?quantity=N` opcional) |
| GET | `/api/mocks/mockingusers` | Genera 50 usuarios por defecto con password `coder123` hasheada |
| POST | `/api/mocks/generateData` | Inserta en MongoDB `{ "users": N, "pets": M }` |
| GET | `/api/mocks/mock-user` | Genera un usuario mock individual |

`/api/mocks` funciona tambien en modo `prod` y dentro del contenedor Docker.

## Estructura del proyecto

```text
src/
  app.js
  config/          # variables de entorno, logger y Swagger
  controllers/     # users, pets, adoptions, sessions
  dao/             # acceso a MongoDB y modelos
  docs/            # YAML de Swagger
  dto/             # transformadores de datos
  errors/          # errores personalizados
  middlewares/     # manejo de errores
  mocks/           # generador de datos mock
  repository/      # repositorios por entidad
  routes/          # routers de la API
  services/        # instancias de servicios
  utils/           # bcrypt, logger, validadores, uploader
test/
  helpers/         # conexion a DB de test y servidor
  integration/     # tests funcionales por router
  unit/            # tests unitarios
```

## Seguridad

- No se versionan `.env`, logs ni JSONs de pruebas.
- `.gitignore` excluye `.env` y `.env.*`.
- El secreto JWT se lee desde `JWT_SECRET`.
- Las respuestas de Users no incluyen la password.
- La imagen Docker se ejecuta con el usuario `node`, no como root.

## Autor

Joaquin Spero - Backend III - Coderhouse

