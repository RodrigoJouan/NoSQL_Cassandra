import { Client } from "cassandra-driver";
import { types } from 'cassandra-driver';
import { v4 as uuidv4 } from "uuid";

const client = new Client({
  contactPoints: ["127.0.0.1"], // altere se seu Cassandra estiver em outro host
  localDataCenter: "datacenter1",
  keyspace: "cinema"
});

const filmes = [
  "The Shawshank Redemption",
  "The Godfather",
  "The Dark Knight",
  "The Godfather Part II",
  "12 Angry Men",
  "Schindler’s List",
  "The Lord of the Rings: The Return of the King",
  "Pulp Fiction",
  "The Good, the Bad and the Ugly",
  "The Lord of the Rings: The Fellowship of the Ring",
  "Fight Club",
  "Inception",
  "Star Wars: Episode V – The Empire Strikes Back",
  "The Matrix",
  "Goodfellas",
  "One Flew Over the Cuckoo’s Nest",
  "Seven Samurai",
  "Se7en",
  "City of God",
  "The Silence of the Lambs",
  "It’s a Wonderful Life",
  "Saving Private Ryan",
  "The Green Mile",
  "Interstellar",
  "Parasite",
  "The Prestige",
  "The Departed",
  "Whiplash",
  "The Intouchables",
  "Gladiator"
];

export async function seed() {
  try {
    await client.connect();
    console.log("✅ Conectado ao Cassandra!");

    // Inserir filmes
    const filmesIds = [];
    for (const nome of filmes) {
      const id = types.Uuid.random(); // gera UUID válido nativo
      await client.execute("INSERT INTO filmes (id, nome) VALUES (?, ?)", [id, nome], { prepare: true });
      filmesIds.push(id);
      console.log(`🎬 Inserido: ${nome}`);
    }

    // Inserir avaliações aleatórias (2–4 por filme)
    for (const id_filme of filmesIds) {
      const qtd = Math.floor(Math.random() * 3) + 2; // 2 a 4 avaliações
      for (let i = 0; i < qtd; i++) {
        const id = types.Uuid.random(); // gera UUID válido nativo
        const nota = Math.floor(Math.random() * 4) + 7; // 7–10
        const data = new Date(
          2025,
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1
        );
        await client.execute(
          "INSERT INTO avaliacoes (id, id_filme, nota, data) VALUES (?, ?, ?, ?)",
          [id, id_filme, nota, data],
          { prepare: true }
        );
      }
    }

    console.log("✅ População concluída com sucesso!");
  } catch (err) {
    console.error("❌ Erro ao popular Cassandra:", err);
  } finally {
    await client.shutdown();
  }
}

//seed();
