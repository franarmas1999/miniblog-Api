const express = require("express");
const router = express.Router();

let authors = [
  {
    id: 1,
    name: "Ana García",
    email: "ana@example.com",
    bio: "Desarrolladora full-stack apasionada por Node.js",
  },
  {
    id: 2,
    name: "Carlos Ruiz",
    email: "carlos@example.com",
    bio: "Escritor técnico especializado en bases de datos",
  },
  {
    id: 3,
    name: "María López",
    email: "maria@example.com",
    bio: "Ingeniera de software con foco en APIs REST",
  },
];

// GET Obtener todos los autores
router.get("/", (req, res) => {
  res.json(authors);
});

// GET Obtener un autor por ID
router.get("/:id", (req, res) => {
  const author = authors.find((a) => a.id === parseInt(req.params.id));

  if (!author) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }

  res.json(author);
});

module.exports = router;
