//* IMPORT, VITEST NO RECIBE REQUIRE.. OBJ DE VITES, APP, Y POOL
import { describe, test, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import pool from "../db/config.js";

//*AL TERMINAR TEST, CERRAMOS CONEX A LA DB
afterAll(async () => {
  await pool.end();
});

//TODO: DESCRIBE ES SOLO PARA AGRUPAR, TEST LO QUE SE PRUEBA, EXPECT LO QUE SE ESPERA

describe("API de authors", () => {
  // Email único por ejecución, para que el test se pueda repetir
  const email = `test-${Date.now()}@example.com`;
  let authorId;

  test("POST /authors crea un autor", async () => {
    const res = await request(app)
      .post("/authors")
      .send({ name: "Autor Test", email, bio: "Bio de prueba" });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Autor Test");
    expect(res.body.email).toBe(email);
    expect(res.body.id).toBeDefined();

    authorId = res.body.id; //TODO ACA QUEDA DEFINIDO AUTHOR.ID
  });

  test("POST /authors sin name devuelve 400", async () => {
    const res = await request(app)
      .post("/authors")
      .send({ email: "otro@example.com" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test("POST /authors con email repetido devuelve 409", async () => {
    const res = await request(app)
      .post("/authors")
      .send({ name: "Duplicado", email });

    expect(res.status).toBe(409);
  });

  test("GET /authors/:id devuelve el autor creado", async () => {
    const res = await request(app).get(`/authors/${authorId}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(authorId);
    expect(res.body.email).toBe(email);
  });

  test("GET /authors devuelve una lista", async () => {
    const res = await request(app).get("/authors");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /authors/999999 devuelve 404", async () => {
    const res = await request(app).get("/authors/999999");

    expect(res.status).toBe(404);
  });

  test("PUT /authors/:id actualiza la bio", async () => {
    const res = await request(app)
      .put(`/authors/${authorId}`)
      .send({ bio: "Bio actualizada" });

    expect(res.status).toBe(200);
    expect(res.body.bio).toBe("Bio actualizada");
    expect(res.body.email).toBe(email); // lo demás no cambia
  });

  test("DELETE /authors/:id elimina el autor", async () => {
    const res = await request(app).delete(`/authors/${authorId}`);

    expect(res.status).toBe(204);
  });

  test("DELETE /authors/999999 devuelve 404", async () => {
    const res = await request(app).delete("/authors/999999");

    expect(res.status).toBe(404);
  });
});
