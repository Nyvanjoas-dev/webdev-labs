import { useEffect, useState } from "react";
import EventForm from "./components/EventForm.jsx";
import AuthForm from "./components/AuthForm.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import { api } from "./api.js";

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/events");
        if (!res.ok) {
          throw new Error(`Server answered ${res.status}.`);
        }
        setEvents(await res.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    // already logged in? ask the server
    api("/api/auth/me")
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  function handleCreated(newEvent) {
    setEvents((prev) => [...prev, newEvent]);
  }

  async function handleDelete(id) {
    setError("");
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 401) {
          setUser(null);
        }
        throw new Error(data.error.message);
      }
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }

  function canDelete(event) {
    return user && (user.role === "admin" || event.ownerId === user.id);
  }

  return (
    <main>
      <h1>Campus Events</h1>

      {user && (
        <header>
          <span>
            {user.email} ({user.role})
          </span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </header>
      )}

      {!checking &&
        (user ? (
          <EventForm onCreated={handleCreated} onUnauthorized={() => setUser(null)} />
        ) : (
          <AuthForm onLogin={setUser} />
        ))}

      {loading && <p>Loading events…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events yet.</p>}

      <ul className="events">
        {events.map((event) => (
          <li key={event.id}>
            <span>
              <strong>{event.title}</strong>
              <br />
              <small>
                {event.date} · {event.place}
              </small>
            </span>
            {canDelete(event) && (
              <button onClick={() => handleDelete(event.id)}>Delete</button>
            )}
          </li>
        ))}
      </ul>

      {user?.role === "admin" && <AdminPanel />}
    </main>
  );
}

export default App;
