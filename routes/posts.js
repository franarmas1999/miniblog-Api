//*IMPOR EXPRESS Y SU OBJ ROUTER
const express = require("express");
const router = express.Router();
const postsService = require("../services/postsService");
const authorsService = require("../services/authorsService");
const { badRequest, notFound } = require("../utils/httpErrors");
const { parseId } = require("../utils/validators");

//TODO: //TODO: CRUD CORRECTOS, CONECTADOS A DB !!!!!!!
// GET Obtener todos los posts
router.get("/", async (req, res) => {
  res.json(await postsService.getAllPosts());
});

// GET Obtener un post por ID
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const post = await postsService.getPostById(id);
  if (!post) throw notFound("Post no encontrado");
  res.json(post);
});

//GET post de autor, con datos de autor, por ID
router.get("/author/:authorId", async (req, res) => {
  const authorId = parseId(req.params.authorId);

  const author = await authorsService.getAuthorById(authorId);
  if (!author) throw notFound("Autor no encontrado");

  res.json(await postsService.getPostsByAuthor(authorId));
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
    throw badRequest(
      "Título, contenido y author_id (número entero) son requeridos",
    );
  }

  if (published !== undefined && typeof published !== "boolean") {
    throw badRequest("published debe ser true o false");
  }

  const newPost = await postsService.createPost({
    title,
    content,
    author_id,
    published,
  });
  res.status(201).json(newPost);
});

// PUT Actualizar un post
router.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const { title, content, published } = req.body;

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim() === "")
  ) {
    throw badRequest("El título no puede estar vacío");
  }
  if (
    content !== undefined &&
    (typeof content !== "string" || content.trim() === "")
  ) {
    throw badRequest("El contenido no puede estar vacío");
  }
  if (published !== undefined && typeof published !== "boolean") {
    throw badRequest("published debe ser true o false");
  }

  const post = await postsService.updatePost(id, { title, content, published });
  if (!post) throw notFound("Post no encontrado");
  res.status(200).json(post);
});

// DELETE Eliminar un post
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const eliminados = await postsService.deletePost(id);
  if (eliminados === 0) throw notFound("Post no encontrado");
  res.status(204).send();
});

//*EXPORTAMOS, PARA LLAMAR EN SERVER.JS
module.exports = router;
