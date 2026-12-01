//*IMPOR EXPRESS Y SU OBJ ROUTER
const express = require("express");
const router = express.Router();
const authorsService = require("../services/authorsService");

//TODO: CRUD CORRECTOS, PERO VAN A CAMBIAR CON DB !!!!!!!
// GET Obtener todos los autores
router.get("/", async (req, res) => {
  try {
    const authors = await authorsService.getAllAuthors();
    res.json(authors);
  } catch (error) {
    console.error("Error obteniendo autores:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET Obtener un autor por ID
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  try {
    const author = await authorsService.getAuthorById(id);
    if (!author) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.json(author);
  } catch (error) {
    console.error("Error obteniendo autor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// POST  Crear un nuevo autor
router.post("/", async (req, res) => {
  const { name, email, bio } = req.body;

  if (typeof name !== "string" || name.trim() === "" || !email) {
    return res.status(400).json({ error: "Nombre y email son requeridos" });
  }

  try {
    const newAuthor = await authorsService.createAuthor({ name, email, bio });
    res.status(201).json(newAuthor);
  } catch (error) {
    if (error.code === "23505") {
      //TODO: LA BASE DETECTA ERROR (UNIQUE)
      return res.status(409).json({ error: "El email ya está registrado" });
    }
    console.error("Error creando autor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// PUT Actualizar un autor
router.put("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  const { name, email, bio } = req.body;

  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    return res.status(400).json({ error: "El nombre no puede estar vacío" });
  }

  try {
    const author = await authorsService.updateAuthor(id, { name, email, bio });
    if (!author) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.status(200).json(author);
  } catch (error) {
    if (error.code === "23505") {
      //TODO: LA BASE DETECTA ERROR (UNIQUE)
      return res.status(409).json({ error: "El email ya está registrado" });
    }
    console.error("Error actualizando autor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// DELETE Eliminar un autor
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  try {
    const eliminados = await authorsService.deleteAuthor(id);
    if (eliminados === 0) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }
    res.status(204).send();
  } catch (error) {
    console.error("Error eliminando autor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

//*EXPORTAMOS, PARA LLAMAR EN SERVER.JS
module.exports = router;
