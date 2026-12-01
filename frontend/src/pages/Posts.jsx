
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function Posts() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [posts, setPosts] = useState([]);
    const [form, setForm] = useState({ title: "", content: "" });
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [selectedUser, setSelectedUser] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const endpoint = selectedUser
                ? `/posts/user/${selectedUser}?page=${page}&limit=5`
                : `/posts?page=${page}&limit=5`;

            const data = await apiRequest(endpoint);

            setPosts(selectedUser ? data.posts || [] : data.posts || []);
            setPagination(data.pagination || {});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [page, selectedUser]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            await apiRequest("/posts", {
                method: "POST",
                body: JSON.stringify(form)
            });

            setForm({ title: "", content: "" });
            setSelectedUser("");
            setPage(1);

            if (page === 1 && !selectedUser) {
                await fetchPosts();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const viewUserPosts = (userId) => {
        setSelectedUser(userId);
        setPage(1);
    };

    const showAllPosts = () => {
        setSelectedUser("");
        setPage(1);
    };

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-8">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Community Posts</h1>
                    <p className="mt-2 text-slate-500">
                        Read and share posts with everyone.
                    </p>
                </div>

                {user && (
                    <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-xl font-bold text-slate-800">Create a Post</h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Post title"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                required
                            />

                            <textarea
                                placeholder="Write something..."
                                value={form.content}
                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                rows={4}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                required
                            />

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {saving ? "Publishing..." : "Publish Post"}
                            </button>
                        </form>
                    </div>
                )}

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-2xl font-bold text-slate-900">
                        {selectedUser ? "User Posts" : "Latest Posts"}
                    </h2>

                    {selectedUser && (
                        <button
                            onClick={showAllPosts}
                            className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                        >
                            Show All Posts
                        </button>
                    )}
                </div>

                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-10 text-center text-slate-500">Loading posts...</p>
                ) : posts.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h3 className="text-lg font-semibold text-slate-700">No posts found</h3>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                        {posts.map((post) => {
                            const author = post.userId;

                            return (
                                <article key={post._id} className="rounded-xl bg-white p-6 shadow-sm">
                                    <h3 className="break-words text-xl font-bold text-slate-800">
                                        {post.title}
                                    </h3>

                                    <p className="mt-3 whitespace-pre-wrap break-words text-slate-600">
                                        {post.content}
                                    </p>

                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-700">
                                                {author?.name || "Unknown author"}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                {new Date(post.createdAt).toLocaleString()}
                                            </p>
                                        </div>

                                        {author?._id && (
                                            <button
                                                onClick={() => viewUserPosts(author._id)}
                                                className="text-sm font-semibold text-blue-600 hover:underline"
                                            >
                                                View author's posts
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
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

export default Posts;
