//*IMPORTAMOS EXPRESS, ROUTES
const express = require("express");
const authorsRouter = require("./routes/authors");
const postsRouter = require("./routes/posts");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

//*CREAMOS SERVIDOR / APP
const app = express();

//*DEFINIMOS PUERTO
const PORT = process.env.PORT || 3000;

//*MIDDLEWARES PARA LEER .req
app.use(express.json());

//*UTILIDADES DE ROUTES
app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);

//*UTILIDADES DE MANEJADORES DE ERRORES MIDDLEWARE
app.use(notFoundHandler);
app.use(errorHandler);

//*ESCUCHAMOS AL PUERTO, LO INICIAMOS
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
