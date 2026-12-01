//*FUNCIONES QUE MANEJAN ERRORES
// Ruta que no existe
function notFoundHandler(req, res) {
  res.status(404).json({ error: "Ruta no encontrada" });
}

// Manejador global: siempre con 4 parámetros
function errorHandler(err, req, res, next) {
  // JSON mal formado en el body
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: "JSON inválido en el cuerpo de la petición" });
  }

  // Errores propios (badRequest, notFound, conflict)
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Errores de PostgreSQL
  switch (err.code) {
    case "23505": // UNIQUE
      return res.status(409).json({ error: "El email ya está registrado" });
    case "23503": // FOREIGN KEY
      return res
        .status(404)
        .json({ error: "El registro relacionado no existe" });
    case "23502": // NOT NULL
      return res.status(400).json({ error: "Falta un campo requerido" });
    case "22P02": // Formato inválido
      return res.status(400).json({ error: "Dato con formato inválido" });
  }

  // Cualquier otra cosa: error inesperado
  console.error("Error no manejado:", err);
  res.status(500).json({ error: "Error interno del servidor" });
}

module.exports = { notFoundHandler, errorHandler };
