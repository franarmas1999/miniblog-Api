# API MiniBlog

API REST para gestionar **autores** (`authors`) y **publicaciones** (`posts`) de un MiniBlog. Desarrollada con Node.js, Express y PostgreSQL, documentada con OpenAPI (Swagger UI), probada con Vitest + Supertest y desplegada en Railway.

- **Autor:** Francisco Armas
- **Curso:** Full Stack Developer, Módulo 2 (Backend)
- **Repositorio:** https://github.com/franarmas1999/miniblog-Api
- **URL pública (Railway):** https://miniblog-api-production-e161bc62.up.railway.app
- **Documentación interactiva (Swagger UI):** https://miniblog-api-production-e161bc62.up.railway.app/api-docs

---

## Tecnologías

| Tecnología                                | Uso                                                |
| ----------------------------------------- | -------------------------------------------------- |
| Node.js                                   | Entorno de ejecución                               |
| Express 5                                 | Framework web y ruteo                              |
| PostgreSQL                                | Base de datos relacional                           |
| `pg` (Pool)                               | Conexión a PostgreSQL con consultas parametrizadas |
| Vitest + Supertest                        | Tests automáticos de la API                        |
| OpenAPI 3.1 + swagger-ui-express + yamljs | Documentación interactiva                          |
| Railway                                   | Despliegue (app + base de datos)                   |

## Estructura del proyecto

```
miniblog-api/
├── app.js                  # Configuración de Express (middlewares, rutas, Swagger, errores)
├── server.js               # Arranque del servidor (app.listen)
├── db/
│   ├── config.js           # Pool de conexión a PostgreSQL
│   └── setup.sql           # Esquema de tablas + datos de ejemplo
├── routes/
│   ├── authors.js          # Endpoints de autores + validaciones
│   └── posts.js            # Endpoints de posts + validaciones
├── services/
│   ├── authorsService.js   # Consultas SQL de autores
│   └── postsService.js     # Consultas SQL de posts
├── middlewares/
│   └── errorHandler.js     # notFoundHandler + errorHandler global
├── utils/
│   ├── httpErrors.js       # Helpers de errores HTTP (badRequest, notFound, conflict)
│   └── validators.js       # parseId
├── tests/
│   ├── authors.test.js
│   └── posts.test.js
├── docs/
│   └── openapi.yaml        # Especificación OpenAPI
├── .env.example
└── package.json
```

La separación es: **rutas** (HTTP y validaciones) → **servicios** (SQL) → **db/config.js** (conexión).

---

## Ejecutar en local

### Requisitos

- Node.js 20 o superior
- PostgreSQL instalado y en ejecución
- Git

### Pasos

1. **Clonar el repositorio e instalar dependencias**

   ```bash
   git clone https://github.com/franarmas1999/miniblog-Api.git
   cd miniblog-Api
   npm install
   ```

2. **Crear la base de datos**

   ```bash
   psql -U postgres -c "CREATE DATABASE miniblog_db;"
   ```

3. **Crear el archivo `.env`** a partir de `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Y completar los valores (ver tabla de variables más abajo). **El archivo `.env` nunca se sube a Git** (está en `.gitignore`).

4. **Crear las tablas y los datos de ejemplo**

   ```bash
   psql -U postgres -d miniblog_db -f db/setup.sql
   ```

   > En Windows, si los acentos se ven mal, ejecutar antes `chcp 65001` y, en PowerShell, `$env:PGCLIENTENCODING = "UTF8"`.

   > Atención: `setup.sql` empieza con `DROP TABLE IF EXISTS`, por lo que **borra y recrea** las tablas. No ejecutarlo sobre una base con datos reales.

5. **Iniciar el servidor**

   ```bash
   npm run dev     # con recarga automática
   # o
   npm start       # modo normal
   ```

   La API queda disponible en `http://localhost:3000` y la documentación en `http://localhost:3000/api-docs`.

### Variables de entorno

| Variable       | Descripción                                      | Ejemplo                                                        |
| -------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL                  | `postgresql://postgres:TU_PASSWORD@localhost:5432/miniblog_db` |
| `PORT`         | Puerto del servidor (opcional, por defecto 3000) | `3000`                                                         |
| `NODE_ENV`     | Entorno. En producción vale `production`         | `development`                                                  |

Cuando `NODE_ENV` no es `production`, la app carga el archivo `.env` automáticamente. En producción las variables las define la plataforma (Railway).

---

## Endpoints

### Authors

| Método | Ruta           | Descripción                            | Respuestas         |
| ------ | -------------- | -------------------------------------- | ------------------ |
| GET    | `/authors`     | Lista todos los autores                | 200                |
| GET    | `/authors/:id` | Obtiene un autor                       | 200, 400, 404      |
| POST   | `/authors`     | Crea un autor                          | 201, 400, 409      |
| PUT    | `/authors/:id` | Actualiza un autor (parcial)           | 200, 400, 404, 409 |
| DELETE | `/authors/:id` | Elimina un autor y sus posts (cascade) | 204, 400, 404      |

### Posts

| Método | Ruta                      | Descripción                                                | Respuestas    |
| ------ | ------------------------- | ---------------------------------------------------------- | ------------- |
| GET    | `/posts`                  | Lista todos los posts                                      | 200           |
| GET    | `/posts/:id`              | Obtiene un post                                            | 200, 400, 404 |
| GET    | `/posts/author/:authorId` | Lista los posts de un autor (con nombre y email del autor) | 200, 400, 404 |
| POST   | `/posts`                  | Crea un post                                               | 201, 400, 404 |
| PUT    | `/posts/:id`              | Actualiza un post (parcial)                                | 200, 400, 404 |
| DELETE | `/posts/:id`              | Elimina un post                                            | 204, 400, 404 |

### Ejemplos de cuerpo (JSON)

Crear autor:

```json
{
  "name": "Ana García",
  "email": "ana@example.com",
  "bio": "Desarrolladora full-stack"
}
```

Crear post:

```json
{
  "title": "Mi primer post",
  "content": "Contenido del post",
  "author_id": 1,
  "published": true
}
```

### Validaciones

- **Authors:** `name` obligatorio (texto no vacío); `email` obligatorio y **único** (si ya existe, 409).
- **Posts:** `title` y `content` obligatorios (texto no vacío); `author_id` entero y existente; `published` booleano (por defecto `false`).
- **IDs en la URL:** deben ser enteros positivos; si no, 400.

### Manejo de errores

Un middleware global devuelve siempre JSON con la forma `{ "error": "mensaje" }`:

| Código | Cuándo                                                                   |
| ------ | ------------------------------------------------------------------------ |
| 400    | Datos inválidos, ID inválido o JSON mal formado                          |
| 404    | Recurso inexistente o ruta no encontrada                                 |
| 409    | Conflicto (por ejemplo, email duplicado)                                 |
| 500    | Error interno (mensaje genérico, el detalle solo se registra en consola) |

---

## Tests

Se usan **Vitest** y **Supertest**. Hay 22 tests (9 de autores y 13 de posts) que cubren casos correctos y casos de error (400, 404, 409).

```bash
npm test          # ejecuta todos los tests una vez
npm run test:watch  # modo observador
```

Los tests se ejecutan contra la base de datos de desarrollo configurada en `.env` y **eliminan los datos que crean**. Antes de correrlos, la base debe tener el esquema creado con `db/setup.sql`.

> Nota: el proyecto usa CommonJS (`require`), pero los archivos de test usan `import` porque Vitest es solo ESM.

---

## Documentación OpenAPI

La especificación está en [`docs/openapi.yaml`](docs/openapi.yaml) (OpenAPI 3.1.1) y se muestra con Swagger UI en `/api-docs`.

- Local: http://localhost:3000/api-docs
- Producción: https://miniblog-api-production-e161bc62.up.railway.app/api-docs

Desde Swagger UI se puede usar **Try it out** en cada endpoint. Para probar contra producción, abrir la documentación desde la URL pública (si se abre desde localhost y se elige el servidor de Railway, el navegador bloquea la llamada por CORS).

---

## Despliegue en Railway

La app y la base de datos corren como **dos servicios** dentro del mismo proyecto de Railway.

### 1. Crear el proyecto y la base de datos

1. Crear un proyecto en [Railway](https://railway.com).
2. Agregar un servicio **PostgreSQL** (**+ Add** → **Database** → **PostgreSQL**). Debe quedar con el nombre `Postgres`.

### 2. Crear las tablas en la base de Railway

La base de Railway empieza vacía, por lo que hay que ejecutar `db/setup.sql` una vez:

1. En el servicio Postgres, activar el acceso público: **Settings → Networking → TCP Proxy**.
2. En **Connect → Public Network**, copiar la URL de conexión **ya resuelta** (no la plantilla con `${{ }}`).
3. Ejecutar desde la carpeta del proyecto:

   ```bash
   psql "URL_PUBLICA_DE_CONEXION" -f db/setup.sql
   ```

   Resultado esperado: `CREATE TABLE` x2, `CREATE INDEX`, `INSERT 0 3` e `INSERT 0 5`.

4. Verificar en **Database → Data** que existan `authors` y `posts`.
5. **Eliminar el TCP Proxy** al terminar, para que la base no quede expuesta a internet. La app no lo necesita.

> La URL pública contiene la contraseña de la base: no debe pegarse en chats, repositorios ni capturas.

### 3. Desplegar la API desde GitHub

1. En el proyecto, **+ Add → GitHub Repo** y elegir `miniblog-Api` (rama `main`).
2. Railway detecta Node.js y ejecuta `npm start`.
3. Cada `git push` a `main` genera un nuevo despliegue automáticamente.

### 4. Variables de entorno de la API

En el servicio de la API → **Variables**:

| Variable       | Valor                        | Explicación                                                                                                     |
| -------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`     | `production`                 | Evita cargar el archivo `.env`                                                                                  |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | Referencia a la **URL interna** de la base. El nombre `Postgres` debe coincidir exactamente con el del servicio |

El puerto lo asigna Railway mediante `PORT`; el servidor lo lee con `process.env.PORT`.

### 5. URL interna vs. URL pública

|                     | Interna                                                      | Pública                                                          |
| ------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------- |
| Para qué sirve      | Comunicación entre servicios del mismo proyecto (API → base) | Acceso desde fuera de Railway                                    |
| Usada por           | La API (`DATABASE_URL`)                                      | Solo para tareas puntuales como ejecutar `setup.sql` desde la PC |
| Expuesta a internet | No                                                           | Sí (por eso se desactiva después de usarla)                      |

### 6. Dominio público de la API

En el servicio de la API → **Settings → Networking → Generate Domain**. La URL generada es:

**https://miniblog-api-production-e161bc62.up.railway.app**

### Verificación del despliegue

- `GET /` devuelve el mensaje de bienvenida y la lista de endpoints.
- `GET /authors` y `GET /posts` devuelven los datos de la base de Railway.
- `POST /authors` crea un registro que se conserva (persistencia).
- `/api-docs` muestra Swagger UI con el servidor de Railway.

---

## Registro del uso de IA

**Herramienta:** Claude (Anthropic), utilizado como **tutor** durante el desarrollo del proyecto, siguiendo la consigna paso a paso.

**Cómo se usó:** la IA explicó los conceptos, propuso el código de cada paso y ayudó a diagnosticar errores a partir de capturas de pantalla. Todo el código se copió, ejecutó y probó manualmente (Thunder Client, psql, Swagger UI, tests y la app desplegada). Las decisiones del proyecto y la verificación de que cada paso funcionara fueron propias.

A continuación se listan los prompts principales, transcriptos tal como fueron enviados, con un resumen de la respuesta recibida. Algunos mensajes incluían capturas de pantalla o código pegado, que no se reproducen acá.

| #   | Prompt (textual)                                                                                                                                                                                                  | Resumen de la respuesta                                                                                                                                           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | "No necesito que me devuelvas un resumen ni nada. Solo haz un esquema... Una vez entiendas todo, me avisas y vamos a la consigna del proyecto"                                                                    | Esquema de las lecturas del módulo; luego se pasó a la consigna.                                                                                                  |
| 2   | "te envio la rubrica. Dale arranquemos con el paso 1, ayudame paso a paso como hacer el setup.sql"                                                                                                                | Plan del proyecto según la rúbrica y comienzo del `setup.sql` (tablas `authors` y `posts`).                                                                       |
| 3   | "entiendo pero indicame desde 0, como creo el sql"                                                                                                                                                                | Instrucciones desde cero: crear la base, el archivo `.sql` y ejecutarlo con `psql`.                                                                               |
| 4   | "se ven raros garcia y lopez"                                                                                                                                                                                     | Diagnóstico de codificación (`client_encoding` en WIN1252). Solución: `chcp 65001` y `$env:PGCLIENTENCODING = "UTF8"`, y volver a ejecutar `setup.sql`.           |
| 5   | "y pero en que resposito de git se guardo?"                                                                                                                                                                       | Explicación de repositorio local vs. remoto y cómo apuntar el remoto correcto con `git remote set-url`.                                                           |
| 6   | "Te paso como quedo en codigo.. me falta agregar la validacion de email ya existente.. dime como lo hago.. Revisa todo"                                                                                           | Revisión del código y validación de email duplicado (respuesta 409) en alta y modificación.                                                                       |
| 7   | "// TODO: validar title, content y author_id (400 si falta alguno) explicame que debo hacer con esos comentarios?"                                                                                                | Explicación de los TODO como lista de validaciones pendientes y cómo implementarlas.                                                                              |
| 8   | "excelente todo funcionando.. pero antes de avanzar explicame: que es el pool.query, como es el tema de $1 [id], result.rows"                                                                                     | `pool.query(sql, [valores])` ejecuta la consulta; `$1` es un parámetro que evita inyección SQL; `result.rows` es el arreglo de filas devueltas.                   |
| 9   | "perfecto pero antes de avanzar explicame el codigo: (getPostsByAuthor)"                                                                                                                                          | Explicación línea por línea de la consulta con `JOIN` entre `posts` y `authors`.                                                                                  |
| 10  | "ESTA BIEN, pero explicame lo que vamos haciendo en la carpte utils, luego en el la middlewares"                                                                                                                  | Rol de `utils` (errores HTTP y validadores) y de `middlewares` (404 y manejo global de errores, que va al final de `app.js`).                                     |
| 11  | "pasame una tabla o lista, con todas las validaciones que debo hacer en thunderclient para el middlware de errores"                                                                                               | Tabla de casos de prueba (400, 404, 409, JSON inválido, ruta inexistente) con método, URL y resultado esperado.                                                   |
| 12  | "El orden importa: `require("./app")` va primero... porque es esto? hay codigo que melo demuestre?"                                                                                                               | Explicación del orden de carga y de la lectura de variables de entorno, con ejemplo de código.                                                                    |
| 13  | "Ahora estoy en el tramo c, creando authors.test.js, veo que utilizas imports, es correcto? porque veniamos usando modules.require"                                                                               | Vitest es solo ESM, por lo que los tests usan `import` aunque el resto del proyecto use `require`.                                                                |
| 14  | "PERFECTO, YA REVISE TODO Y ESTA OK.. PERO ME INTERESA QUE ANTES DE LA DOCUMENTACION ME EXPLIQUES EN DETALLE EL CODIGO DE LOS ARCHIVOS TEST... QUE HACE DESCRIBE, SUS LINEAS, COMO ES LA SINTAXIS TEST Y EXPECT," | Explicación de `describe`, `test`, `expect`, `beforeAll`/`afterAll`, Supertest y el patrón Arrange-Act-Assert.                                                    |
| 15  | "porque me marca ese error?" (captura de Swagger con un DELETE que devolvía 400)                                                                                                                                  | Swagger enviaba literalmente `/authors/{id}`: el parámetro definido a nivel de ruta no se resolvía. Solución: definir el parámetro `id` dentro de cada operación. |
| 16  | "pasame el archivo yaml completo corregido, asi lo pego directamente"                                                                                                                                             | `openapi.yaml` completo y corregido.                                                                                                                              |
| 17  | "a ver decime paso a paso y pasame aca lo que debo copiar"                                                                                                                                                        | Guía para obtener la conexión pública de la base en Railway.                                                                                                      |
| 18  | "estoy en el tramo C, explicame bien que tengo que hacer, no se donde esta New"                                                                                                                                   | Ubicación del botón **+ Add → GitHub Repo** y pasos para desplegar la API.                                                                                        |
| 19  | "antes de hacer el commit, me gustaria probar si va todo ok, lo puedes hacer en swagger?"                                                                                                                         | Prueba local de Swagger y explicación de por qué probar contra Railway desde localhost falla por CORS.                                                            |

**Problemas encontrados y resueltos con ayuda de la IA:** acentos corruptos por codificación del cliente `psql`; remoto de Git mal configurado; `DELETE` que quedaba colgado por falta de `.send()`; errores 500 por validaciones sobre valores `undefined`; el parámetro `id` sin resolver en Swagger UI; y la plantilla `${{ }}` de Railway copiada en lugar de la URL ya resuelta.

---

## Licencia

Proyecto académico realizado para el Módulo 2 (Backend) del curso Full Stack Developer.
