//*IMPOR EXPRESS Y SU OBJ ROUTER
const express = require("express");
const router = express.Router();

//!ESTE ARRAY SE REEMPLAZARA POR DB !!!!!!!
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

//TODO: CRUD CORRECTOS, PERO VAN A CAMBIAR CON DB !!!!!!!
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

// POST  Crear un nuevo autor
router.post("/", (req, res) => {
  const { name, email, bio } = req.body;
  if (typeof name !== "string" || name.trim() === "" || !email) {
    return res.status(400).json({ error: "Nombre y email son requeridos" });
  }
  const emailExiste = authors.some((a) => a.email === email);
  if (emailExiste) {
    return res.status(409).json({ error: "El email ya está registrado" });
  }
  const newAuthor = {
    id: authors.length + 1,
    name,
    email,
    bio: bio || "",
  };
  authors.push(newAuthor);
  res.status(201).json(newAuthor);
});

// PUT Actualizar un autor
router.put("/:id", (req, res) => {
  const author = authors.find((a) => a.id === parseInt(req.params.id));
  if (!author) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }
  const { name, email, bio } = req.body;
  if (email) {
    const emailEnUso = authors.some(
      (a) => a.email === email && a.id !== author.id,
    );
    if (emailEnUso) {
      return res.status(409).json({ error: "El email ya está registrado" });
    }
  }
  if (name) author.name = name;
  if (email) author.email = email;
  if (bio !== undefined) author.bio = bio;
  res.status(200).json(author);
});

// DELETE Eliminar un autor
router.delete("/:id", (req, res) => {
  const index = authors.findIndex((a) => a.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Autor no encontrado" });
  }
  authors.splice(index, 1);
  res.status(204).send();
});

//*EXPORTAMOS, PARA LLAMAR EN SERVER.JS
module.exports = router;
