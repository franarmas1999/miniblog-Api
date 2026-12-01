//*IMPORTAMOS EXPRESS, ROUTES
const express = require("express");
const authorsRouter = require("./routes/authors");
const postsRouter = require("./routes/posts");

//*CREAMOS SERVIDOR / APP
const app = express();

//*DEFINIMOS PUERTO
const PORT = process.env.PORT || 3000;

//*MIDDLEWARES PARA LEER .req
app.use(express.json());

//*UTILIDADES DE ROUTES
app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);

/*Mje de Prueba
app.get("/", (req, res) => {
  res.json({ message: "Hello World" });
});*/

//*ESCUCHAMOS AL PUERTO, LO INICIAMOS
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
