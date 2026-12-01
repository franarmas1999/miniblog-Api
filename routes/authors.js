//*IMPOR EXPRESS Y SU OBJ ROUTER
const express = require("express");
const router = express.Router();
const authorsService = require("../services/authorsService");
const { badRequest, notFound } = require("../utils/httpErrors");
const { parseId } = require("../utils/validators");

//TODO: CRUD CORRECTOS, CONECTADOS A DB !!!!!!!
// GET Obtener todos los autores
router.get("/", async (req, res) => {
  res.json(await authorsService.getAllAuthors());
});

// GET Obtener un autor por ID
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const author = await authorsService.getAuthorById(id);
  if (!author) throw notFound("Autor no encontrado");
  res.json(author);
});

// POST  Crear un nuevo autor
router.post("/", async (req, res) => {
  const { name, email, bio } = req.body;

  if (typeof name !== "string" || name.trim() === "" || !email) {
    throw badRequest("Nombre y email son requeridos");
  }

  const newAuthor = await authorsService.createAuthor({ name, email, bio });
  res.status(201).json(newAuthor);
});

// PUT Actualizar un autor
router.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const { name, email, bio } = req.body;

  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    throw badRequest("El nombre no puede estar vacío");
  }

  const author = await authorsService.updateAuthor(id, { name, email, bio });
  if (!author) throw notFound("Autor no encontrado");
  res.status(200).json(author);
});

// DELETE Eliminar un autor
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const eliminados = await authorsService.deleteAuthor(id);
  if (eliminados === 0) throw notFound("Autor no encontrado");
  res.status(204).send();
});

//*EXPORTAMOS, PARA LLAMAR EN SERVER.JS
module.exports = router;
