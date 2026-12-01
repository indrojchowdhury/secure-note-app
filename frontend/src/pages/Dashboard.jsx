
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [notes, setNotes] = useState([]);
    const [form, setForm] = useState({ title: "", content: "" });
    const [editingId, setEditingId] = useState(null);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchNotes = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await apiRequest(`/notes?page=${page}&limit=5`);
            setNotes(data.notes || []);
            setPagination(data.pagination || {});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchNotes();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [fetchNotes]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            if (editingId) {
                await apiRequest(`/notes/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(form)
                });
            } else {
                await apiRequest("/notes", {
                    method: "POST",
                    body: JSON.stringify(form)
                });
            }

            setForm({ title: "", content: "" });
            setEditingId(null);
            setPage(1);

            if (page === 1) {
                await fetchNotes();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (note) => {
        setEditingId(note._id);
        setForm({
            title: note.title,
            content: note.content
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this note?")) {
            return;
        }

        try {
            await apiRequest(`/notes/${id}`, {
                method: "DELETE"
            });

            if (notes.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await fetchNotes();
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm({ title: "", content: "" });
    };

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-8">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Welcome, {user?.name}
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Manage your personal notes securely.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="mb-5 text-xl font-bold text-slate-800">
                        {editingId ? "Edit Note" : "Create New Note"}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Note title"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            required
                        />

                        <textarea
                            placeholder="Write your note..."
                            value={form.content}
                            onChange={(e) => setForm({ ...form, content: e.target.value })}
                            rows={5}
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            required
                        />

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {saving ? "Saving..." : editingId ? "Update Note" : "Create Note"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="rounded-lg bg-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-300"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-slate-900">My Notes</h2>
                    <span className="text-sm text-slate-500">
                        Page {page}
                    </span>
                </div>

                {loading ? (
                    <p className="py-10 text-center text-slate-500">Loading notes...</p>
                ) : notes.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h3 className="text-lg font-semibold text-slate-700">No notes yet</h3>
                        <p className="mt-2 text-slate-500">Create your first note above.</p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                        {notes.map((note) => (
                            <div key={note._id} className="rounded-xl bg-white p-6 shadow-sm">
                                <h3 className="break-words text-xl font-bold text-slate-800">
                                    {note.title}
                                </h3>

                                <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">
                                    {note.content}
                                </p>

                                <p className="mt-4 text-xs text-slate-400">
                                    {new Date(note.createdAt).toLocaleString()}
                                </p>

                                <div className="mt-5 flex gap-3">
                                    <button
                                        onClick={() => handleEdit(note)}
                                        className="rounded-lg bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-200"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(note._id)}
                                        className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        disabled={page <= 1 || loading}
                        onClick={() => setPage((current) => current - 1)}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <span className="font-medium text-slate-600">{page}</span>

                    <button
                        disabled={!pagination.hasNextPage || loading}
                        onClick={() => setPage((current) => current + 1)}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
