//*IMPORTAMOS EXPRESS, ROUTES
const app = require("./app");

//*DEFINIMOS PUERTO
const PORT = process.env.PORT || 3000;

//*ESCUCHAMOS AL PUERTO, LO INICIAMOS
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
