//*IMP UN ATAJO DE ERROR DE UTILS
const { badRequest } = require("./httpErrors");

//*FUNCION PARA VALIDAR QUE EL ID SEA NUMERO
function parseId(value) {
  const id = parseInt(value);
  if (Number.isNaN(id)) {
    throw badRequest("El id debe ser un número");
  }
  return id;
}

module.exports = { parseId };
