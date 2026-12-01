//*FUNCION QUE CREA ERRORES CON SU CODIGO HTTP
function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

//*EXP ATAJOS, CADA UNO LLAMA A LA FUNCION
module.exports = {
  badRequest: (message) => createError(400, message),
  notFound: (message) => createError(404, message),
  conflict: (message) => createError(409, message),
};
