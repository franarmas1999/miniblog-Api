//*IMPORTAMOS POOL
const pool = require("../db/config");

//*FUNCIONES ASYN QUE LAS VAMOS A LLAMAR EN ROUTES
async function getAllPosts() {
  const result = await pool.query("SELECT * FROM posts ORDER BY id");
  return result.rows;
}

async function getPostById(id) {
  const result = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
  return result.rows[0];
}

//POST DE UN AUTOR, CON DATOS DEL AUTOR
async function getPostsByAuthor(authorId) {
  const result = await pool.query(
    `SELECT
        posts.id,
        posts.title,
        posts.content,
        posts.published,
        posts.created_at,
        authors.id AS author_id,
        authors.name AS author_name,
        authors.email AS author_email
      FROM posts
      JOIN authors ON posts.author_id = authors.id
      WHERE posts.author_id = $1
      ORDER BY posts.created_at DESC`,
    [authorId],
  );
  return result.rows;
}

async function createPost({ title, content, author_id, published }) {
  const result = await pool.query(
    `INSERT INTO posts (title, content, author_id, published)
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
    [title, content, author_id, published ?? false],
  );
  return result.rows[0];
}

async function updatePost(id, { title, content, published }) {
  const result = await pool.query(
    `UPDATE posts
      SET title = COALESCE($1, title),
          content = COALESCE($2, content),
          published = COALESCE($3, published)
      WHERE id = $4
     RETURNING *`,
    [title, content, published, id],
  );
  return result.rows[0];
}

async function deletePost(id) {
  const result = await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  return result.rowCount;
}

//*EXPORTAMOS LAS FUNCIONES ASYN
module.exports = {
  getAllPosts,
  getPostById,
  getPostsByAuthor,
  createPost,
  updatePost,
  deletePost,
};
