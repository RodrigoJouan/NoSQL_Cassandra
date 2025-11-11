import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { Client } from "cassandra-driver";
import { types as cassandraTypes } from 'cassandra-driver';
import { seed } from './Dados/seed.js';

const app = express();
app.use(cors());
app.use(express.json());

// --- Conexão Cassandra ---
const client = new Client({
  contactPoints: ["127.0.0.1"], // ajuste conforme seu host Docker
  localDataCenter: "datacenter1",
  keyspace: "cinema"
});

async function conectar() {
  try {
    await client.connect();
    console.log("✅ Conectado ao Cassandra!");
  } catch (err) {
    console.error("Erro ao conectar ao Cassandra:", err);
  }
}
conectar();

// --- ENDPOINTS ---

// 1️⃣ Listar todos os filmes
app.get("/filmes", async (req, res) => {
  try {
    const result = await client.execute("SELECT id, nome FROM filmes");
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar filmes:", err);
    res.status(500).json({ error: "Erro ao buscar filmes" });
  }
});

// 2️⃣ Cadastrar novo filme
app.post("/filmes", async (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ error: "Nome é obrigatório" });

  try {
    const id = uuidv4();
    await client.execute("INSERT INTO filmes (id, nome) VALUES (?, ?)", [id, nome]);
    res.json({ id, nome });
  } catch (err) {
    console.error("Erro ao inserir filme:", err);
    res.status(500).json({ error: "Erro ao inserir filme" });
  }
});

// 3️⃣ Avaliar filme
app.post("/avaliacoes", async (req, res) => {
  const { id_filme, nota } = req.body;
  if (!id_filme || nota === undefined)
    return res.status(400).json({ error: "id_filme e nota são obrigatórios" });

  try {
    const id = cassandraTypes.Uuid.random();
    const data = new Date();
    await client.execute(
      "INSERT INTO avaliacoes (id, id_filme, nota, data) VALUES (?, ?, ?, ?)",
      [id, id_filme, nota, data],
      { prepare: true }
    );
    res.json({ id, id_filme, nota, data });
  } catch (err) {
    console.error("Erro ao avaliar:", err);
    res.status(500).json({ error: "Erro ao avaliar filme" });
  }
});

// 4️⃣ Listar avaliações de um filme
app.get("/avaliacoes/:id_filme", async (req, res) => {
  const { id_filme } = req.params;
  try {
    const result = await client.execute(
      "SELECT id, nota, data FROM avaliacoes WHERE id_filme = ? ALLOW FILTERING",
      [id_filme]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar avaliações:", err);
    res.status(500).json({ error: "Erro ao buscar avaliações" });
  }
});

// --- Inicialização ---
const PORT = process.env.PORT || 3000;
seed();
app.listen(PORT, () => console.log(`🚀 Servidor rodando em http://localhost:${PORT}`));
