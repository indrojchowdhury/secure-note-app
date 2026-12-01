
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("users");
    const [users, setUsers] = useState([]);
    const [notes, setNotes] = useState([]);
    const [groups, setGroups] = useState([]);

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        name: "",
        email: "",
        password: "",
        role: "user",
        interests: ""
    };

    const [form, setForm] = useState(emptyForm);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await apiRequest(`/users?page=${page}&limit=5`);
            setUsers(data.users || []);
            setPagination(data.pagination || {});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page]);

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

    const fetchGroups = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await apiRequest(`/users/group-by-interests?page=${page}&limit=5`);
            setGroups(data.groups || []);
            setPagination(data.pagination || {});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        if (activeTab === "users") fetchUsers();
        if (activeTab === "notes") fetchNotes();
        if (activeTab === "groups") fetchGroups();
    }, [activeTab, fetchUsers, fetchNotes, fetchGroups]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const payload = {
                name: form.name,
                email: form.email,
                role: form.role,
                interests: form.interests
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
            };

            if (form.password) {
                payload.password = form.password;
            }

            if (editingId) {
                await apiRequest(`/users/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
            } else {
                if (!form.password) {
                    setError("Password is required for a new user");
                    setSaving(false);
                    return;
                }

                await apiRequest("/users", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
            }

            setForm(emptyForm);
            setEditingId(null);
            setPage(1);

            if (page === 1) {
                await fetchUsers();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (user) => {
        setEditingId(user._id);

        setForm({
            name: user.name,
            email: user.email,
            password: "",
            role: user.role,
            interests: (user.interests || []).join(", ")
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) {
            return;
        }

        try {
            await apiRequest(`/users/${id}`, {
                method: "DELETE"
            });

            if (users.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await fetchUsers();
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const changeTab = (tab) => {
        setActiveTab(tab);
        setPage(1);
        setError("");
    };

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
                    <p className="mt-2 text-slate-500">Manage users and monitor application data.</p>
                </div>

                <div className="mb-7 flex flex-wrap gap-3">
                    {[
                        ["users", "Manage Users"],
                        ["notes", "All Notes"],
                        ["groups", "Interest Groups"]
                    ].map(([tab, label]) => (
                        <button
                            key={tab}
                            onClick={() => changeTab(tab)}
                            className={`rounded-lg px-5 py-3 font-semibold transition ${
                                activeTab === tab
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {activeTab === "users" && (
                    <>
                        <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
                            <h2 className="mb-5 text-xl font-bold text-slate-800">
                                {editingId ? "Update User" : "Create User"}
                            </h2>

                            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                                <input
                                    type="text"
                                    placeholder="Full name"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                    required
                                />

                                <input
                                    type="email"
                                    placeholder="Email address"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder={editingId ? "New password (optional)" : "Password"}
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                    required={!editingId}
                                    minLength={6}
                                />

                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>

                                <input
                                    type="text"
                                    placeholder="Interests (Reading, Chess)"
                                    value={form.interests}
                                    onChange={(e) => setForm({ ...form, interests: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 md:col-span-2"
                                />

                                <div className="flex flex-wrap gap-3 md:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                    >
                                        {saving ? "Saving..." : editingId ? "Update User" : "Create User"}
                                    </button>

                                    {editingId && (
                                        <button
                                            type="button"
                                            onClick={cancelEdit}
                                            className="rounded-lg bg-slate-200 px-6 py-3 font-semibold text-slate-700"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <h2 className="mb-5 text-xl font-bold text-slate-800">All Users</h2>

                            {loading ? (
                                <p className="py-8 text-center text-slate-500">Loading users...</p>
                            ) : users.length === 0 ? (
                                <p className="py-8 text-center text-slate-500">No users found.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="border-b bg-slate-50 text-slate-600">
                                            <tr>
                                                <th className="p-3">Name</th>
                                                <th className="p-3">Email</th>
                                                <th className="p-3">Role</th>
                                                <th className="p-3">Interests</th>
                                                <th className="p-3">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((user) => (
                                                <tr key={user._id} className="border-b last:border-0">
                                                    <td className="p-3 font-medium">{user.name}</td>
                                                    <td className="p-3">{user.email}</td>
                                                    <td className="p-3">
                                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                            user.role === "admin"
                                                                ? "bg-purple-100 text-purple-700"
                                                                : "bg-blue-100 text-blue-700"
                                                        }`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="p-3">{(user.interests || []).join(", ") || "-"}</td>
                                                    <td className="p-3">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleEdit(user)}
                                                                className="rounded bg-amber-100 px-3 py-2 text-amber-700"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(user._id)}
                                                                className="rounded bg-red-100 px-3 py-2 text-red-700"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {activeTab === "notes" && (
                    <div className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-xl font-bold text-slate-800">All Users' Notes</h2>

                        {loading ? (
                            <p className="py-8 text-center text-slate-500">Loading notes...</p>
                        ) : notes.length === 0 ? (
                            <p className="py-8 text-center text-slate-500">No notes found.</p>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-2">
                                {notes.map((note) => (
                                    <div key={note._id} className="rounded-lg border border-slate-200 p-5">
                                        <h3 className="text-lg font-bold text-slate-800">{note.title}</h3>
                                        <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">{note.content}</p>
                                        <p className="mt-4 text-xs text-slate-400">
                                            Created: {new Date(note.createdAt).toLocaleString()}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Owner: {note.userId?.name || "Unknown user"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "groups" && (
                    <div className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-xl font-bold text-slate-800">Users Grouped by Interests</h2>

                        {loading ? (
                            <p className="py-8 text-center text-slate-500">Loading groups...</p>
                        ) : groups.length === 0 ? (
                            <p className="py-8 text-center text-slate-500">No interest groups found.</p>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {groups.map((group) => (
                                    <div key={group._id} className="rounded-lg border border-slate-200 p-5">
                                        <h3 className="text-lg font-bold capitalize text-slate-800">
                                            {group._id}
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            {group.users?.length || 0} users
                                        </p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {(group.users || []).map((user) => (
                                                <span
                                                    key={user._id}
                                                    className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
                                                >
                                                    {user.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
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

export default AdminDashboard;
