
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <nav className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 px-6 py-4 text-white md:px-10">
            <Link to="/" className="text-xl font-bold tracking-wide">
                Secure Notes
            </Link>

            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                <Link to="/posts" className="text-slate-300 hover:text-white">
                    Community Posts
                </Link>

                {user ? (
                    <>
                        <Link to="/dashboard" className="text-slate-300 hover:text-white">
                            Dashboard
                        </Link>

                        {user.role === "admin" && (
                            <Link to="/admin" className="text-slate-300 hover:text-white">
                                Admin
                            </Link>
                        )}

                        <button
                            onClick={handleLogout}
                            className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-slate-300 hover:text-white">
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700"
                        >
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
