//*CARGAMOS .env SOLO EN DESARROLLO
if (process.env.NODE_ENV !== "production") {
  process.loadEnvFile(".env");
}

//*IMP Y CREAMOS POOL
const { Pool } = require("pg");
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

//*EXPORTAMOS POOL
module.exports = pool;
