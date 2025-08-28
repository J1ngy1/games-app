import { useEffect, useState } from "react";
import "./App.css";
import { fetchGames, type Game } from "./fetchGames";

type SaveGame = (g: Game) => void;

export default function App() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGames();
      setGames(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load games");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const saveGame: SaveGame = (g) =>
    setGames((prev) => prev.map((it) => (it.id === g.id ? g : it)));

  return (
    <div className="page">
      <h1>Games</h1>

      {loading && <p className="muted">Loading…</p>}

      {error && (
        <div className="error">
          <p>{error}</p>
          <button className="btn" onClick={load}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid">
          {games.map((g) => (
            <GameCard key={g.id} game={g} onSave={saveGame} />
          ))}
        </div>
      )}
    </div>
  );
}

function GameCard({ game, onSave }: { game: Game; onSave: SaveGame }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(game.name);
  const [inStock, setInStock] = useState(game.inStock);

  const startEdit = () => {
    setName(game.name);
    setInStock(game.inStock);
    setEditing(true);
  };

  const save = () => {
    onSave({ ...game, name, inStock });
    setEditing(false);
  };

  return (
    <div className="card">
      {!editing ? (
        <>
          <div className="title">{game.name}</div>
          <div className={`status ${game.inStock ? "ok" : "bad"}`}>
            {game.inStock ? "In Stock" : "Out of Stock"}
          </div>
          <button className="btn" onClick={startEdit}>
            Edit
          </button>
        </>
      ) : (
        <>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Game name"
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
            <span>In stock</span>
          </label>
          <div className="actions">
            <button className="btn" onClick={save}>
              Save
            </button>
            <button className="btn secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
}
