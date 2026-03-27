/**
 * src/pages/Dashboard.jsx
 * Main keeper notes page - connected to the backend API
 * Fetches, creates, and deletes notes via REST API
 */
import React, { useState, useEffect, useContext, useCallback } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Note from "../components/Note";
import CreateArea from "../components/CreateArea";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";
import CircularProgress from "@mui/material/CircularProgress";

function Dashboard() {
    const { user, logout } = useContext(AuthContext);

    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ── Fetch notes from backend on mount ──
    const fetchNotes = useCallback(async () => {
        try {
            setLoading(true);
            const res = await API.get("/notes", {
                params: { page: 1, limit: 100 },
            });
            setNotes(res.data.data.notes);
            setError("");
        } catch (err) {
            setError("Failed to load notes.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    // ── Create note via API ──
    async function addNote(newNote) {
        try {
            const res = await API.post("/notes", {
                title: newNote.title,
                content: newNote.content,
            });
            setNotes((prev) => [res.data.data.note, ...prev]);
        } catch (err) {
            setError("Failed to create note.");
            console.error(err);
        }
    }

    // ── Delete note via API ──
    async function deleteNote(noteId) {
        try {
            await API.delete(`/notes/${noteId}`);
            setNotes((prev) => prev.filter((n) => n.id !== noteId));
        } catch (err) {
            setError("Failed to delete note.");
            console.error(err);
        }
    }

    return (
        <div>
            <Header user={user} onLogout={logout} />
            <CreateArea onAdd={addNote} />

            {error && <p className="api-error">{error}</p>}

            {loading ? (
                <div style={{ textAlign: "center", marginTop: "40px" }}>
                    <CircularProgress sx={{ color: "#f5ba13" }} />
                </div>
            ) : notes.length === 0 ? (
                <p className="no-notes">No notes yet. Start writing!</p>
            ) : (
                notes.map((noteItem) => (
                    <Note
                        key={noteItem.id}
                        id={noteItem.id}
                        title={noteItem.title}
                        content={noteItem.content}
                        onDelete={deleteNote}
                    />
                ))
            )}

            <Footer />
        </div>
    );
}

export default Dashboard;
