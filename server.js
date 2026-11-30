//Importamos Express
const express = require("express");
//Creamos el servidor
const app = express();
//Definimos puerto
const PORT = process.env.PORT || 3000;

//importamos routes
const authorsRouter = require("./routes/authors");

//Middleware para leer lo que llega en .req
app.use(express.json());

//
app.use("/authors", authorsRouter);

/*Mje de Prueba
app.get("/", (req, res) => {
  res.json({ message: "Hello World" });
});*/

//Iniciamos el servidor en el puerto
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
