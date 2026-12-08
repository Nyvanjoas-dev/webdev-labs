import { useEffect, useState } from "react";
import EventForm from "./components/EventForm.jsx";
import AuthForm from "./components/AuthForm.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import { api, restoreSession, setToken } from "./api.js";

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
    // Already logged in? The httpOnly refresh cookie proves it to the server.
    restoreSession()
      .then((data) => {
        setToken(data?.token ?? null);
        setUser(data?.user ?? null);
      })
      .finally(() => setChecking(false));
  }, []);

  function handleCreated(newEvent) {
    setEvents((prev) => [...prev, newEvent]);
  }

  async function handleDelete(id) {
    setError("");
    try {
      await api(`/api/events/${id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      if (err.status === 401) {
        setToken(null);
        setUser(null);
      }
      setError(err.message);
    }
  }

  async function handleLogout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      setToken(null);
      setUser(null);
    }
  }

  function handleUnauthorized() {
    setToken(null);
    setUser(null);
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
          <EventForm onCreated={handleCreated} onUnauthorized={handleUnauthorized} />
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
