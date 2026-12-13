import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-navbar px-4">
      <span className="navbar-brand fw-bold">JobTrack</span>
      <div className="navbar-nav me-auto">
        <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
        <NavLink className="nav-link" to="/jobs">Jobs</NavLink>
        <NavLink className="nav-link" to="/applications">Applications</NavLink>
        {user?.role === "ADMIN" && (
          <NavLink className="nav-link" to="/admin">Admin</NavLink>
        )}
      </div>
      <span className="text-light me-3">Hi, {user?.name}</span>
      <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
        Logout
      </button>
    </nav>
  );
}

export default Navbar;