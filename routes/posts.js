//*IMPOR EXPRESS Y SU OBJ ROUTER
const express = require("express");
const router = express.Router();
const postsService = require("../services/postsService");
const authorsService = require("../services/authorsService");

//TODO: //TODO: CRUD CORRECTOS, CONECTADOS A DB !!!!!!!
// GET Obtener todos los posts
router.get("/", async (req, res) => {
  try {
    const posts = await postsService.getAllPosts();
    res.json(posts);
  } catch (error) {
    console.error("Error obteniendo posts:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// GET Obtener un post por ID
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  try {
    const post = await postsService.getPostById(id);
    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.json(post);
  } catch (error) {
    console.error("Error obteniendo post:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

//GET post de autor, con datos de autor, por ID
router.get("/author/:authorId", async (req, res) => {
  const authorId = parseInt(req.params.authorId);
  if (Number.isNaN(authorId)) {
    return res.status(400).json({ error: "El authorId debe ser un número" });
  }

  try {
    const author = await authorsService.getAuthorById(authorId);
    if (!author) {
      return res.status(404).json({ error: "Autor no encontrado" });
    }

    const posts = await postsService.getPostsByAuthor(authorId);
    res.json(posts);
  } catch (error) {
    console.error("Error obteniendo posts del autor:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// POST Crear un nuevo post
router.post("/", async (req, res) => {
  const { title, content, author_id, published } = req.body;

  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof content !== "string" ||
    content.trim() === "" ||
    !Number.isInteger(author_id)
  ) {
    return res.status(400).json({
      error: "Título, contenido y author_id (número entero) son requeridos",
    });
  }

  if (published !== undefined && typeof published !== "boolean") {
    return res.status(400).json({ error: "published debe ser true o false" });
  }

  try {
    const newPost = await postsService.createPost({
      title,
      content,
      author_id,
      published,
    });
    res.status(201).json(newPost);
  } catch (error) {
    if (error.code === "23503") {
      //todo: ESTE ERROR LO REGISTRA LA DB
      return res.status(404).json({ error: "El autor especificado no existe" });
    }
    console.error("Error creando post:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// PUT Actualizar un post
router.put("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  const { title, content, published } = req.body;

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim() === "")
  ) {
    return res.status(400).json({ error: "El título no puede estar vacío" });
  }
  if (
    content !== undefined &&
    (typeof content !== "string" || content.trim() === "")
  ) {
    return res.status(400).json({ error: "El contenido no puede estar vacío" });
  }
  if (published !== undefined && typeof published !== "boolean") {
    return res.status(400).json({ error: "published debe ser true o false" });
  }

  try {
    const post = await postsService.updatePost(id, {
      title,
      content,
      published,
    });
    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.status(200).json(post);
  } catch (error) {
    console.error("Error actualizando post:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// DELETE Eliminar un post
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número" });
  }

  try {
    const eliminados = await postsService.deletePost(id);
    if (eliminados === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }
    res.status(204).send();
  } catch (error) {
    console.error("Error eliminando post:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

//*EXPORTAMOS, PARA LLAMAR EN SERVER.JS
module.exports = router;
