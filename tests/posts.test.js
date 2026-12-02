//* IMPORT, VITEST NO RECIBE REQUIRE.. OBJ DE VITES, APP, Y POOL
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../db/config.js";

//TODO: DESCRIBE ES SOLO PARA AGRUPAR, TEST LO QUE SE PRUEBA, EXPECT LO QUE SE ESPERA

describe("API de posts", () => {
  let authorId; // autor propio de este archivo de tests
  let postId; // post que vamos a crear y reutilizar

  //* ANTES DE TODO, CREAMOS UN AUTOR PARA EJECUTAR LOS POSTS TESTS
  beforeAll(async () => {
    const res = await request(app)
      .post("/authors")
      .send({
        name: "Autor Posts Test",
        email: `posts-test-${Date.now()}@example.com`,
      });

    authorId = res.body.id; //TODO ACA QUEDA DEFINIDO AUTHOR.ID, EL ID SE LO DA LA DB
  });

  //* AL TERMINAR, BORRAMOS EL AUTOT (SUS POSTS SE BORRAN POR CASCADE)
  //* Y CERRAMOS CONEX DB
  afterAll(async () => {
    if (authorId) {
      await request(app).delete(`/authors/${authorId}`);
    }
    await pool.end();
  });

  // ---------- POST ----------

  test("POST /posts crea un post", async () => {
    const res = await request(app).post("/posts").send({
      title: "Post de prueba",
      content: "Contenido de prueba",
      author_id: authorId,
      published: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Post de prueba");
    expect(res.body.author_id).toBe(authorId);
    expect(res.body.published).toBe(true);
    expect(res.body.id).toBeDefined();

    postId = res.body.id; //TODO ACA QUEDA DEFINIDO POST.ID
  });

  test("POST /posts sin title devuelve 400", async () => {
    const res = await request(app)
      .post("/posts")
      .send({ content: "Texto", author_id: authorId });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test("POST /posts con author_id como texto devuelve 400", async () => {
    const res = await request(app)
      .post("/posts")
      .send({ title: "T", content: "T", author_id: "1" });

    expect(res.status).toBe(400);
  });

  test("POST /posts con un autor inexistente devuelve 404", async () => {
    const res = await request(app)
      .post("/posts")
      .send({ title: "T", content: "T", author_id: 999999 });

    expect(res.status).toBe(404);
  });

  //  ---------- GET ----------

  test("GET /posts devuelve una lista", async () => {
    const res = await request(app).get("/posts");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /posts/:id devuelve el post creado", async () => {
    const res = await request(app).get(`/posts/${postId}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(postId);
    expect(res.body.title).toBe("Post de prueba");
  });

  test("GET /posts/999999 devuelve 404", async () => {
    const res = await request(app).get("/posts/999999");

    expect(res.status).toBe(404);
  });

  test("GET /posts/author/:authorId devuelve los posts con los datos del autor", async () => {
    const res = await request(app).get(`/posts/author/${authorId}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe("Post de prueba");
    expect(res.body[0].author_name).toBe("Autor Posts Test");
    expect(res.body[0].author_email).toBeDefined();
  });

  test("GET /posts/author/999999 devuelve 404", async () => {
    const res = await request(app).get("/posts/author/999999");

    expect(res.status).toBe(404);
  });

  // ---------- PUT ----------

  test("PUT /posts/:id actualiza el título", async () => {
    const res = await request(app)
      .put(`/posts/${postId}`)
      .send({ title: "Título editado" });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Título editado");
    expect(res.body.content).toBe("Contenido de prueba"); // lo demás no cambia
  });

  test("PUT /posts/:id con título vacío devuelve 400", async () => {
    const res = await request(app).put(`/posts/${postId}`).send({ title: "" });

    expect(res.status).toBe(400);
  });

  // ---------- DELETE ----------

  test("DELETE /posts/:id elimina el post", async () => {
    const res = await request(app).delete(`/posts/${postId}`);

    expect(res.status).toBe(204);
  });

  test("DELETE /posts/999999 devuelve 404", async () => {
    const res = await request(app).delete("/posts/999999");

    expect(res.status).toBe(404);
  });
});
