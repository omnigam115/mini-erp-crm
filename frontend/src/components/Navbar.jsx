import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="navbar">
      <h2>Dashboard</h2>

      <div className="navbar-user">
        <span>{user?.name}</span>
        <strong>{user?.role}</strong>
      </div>
    </header>
  );
}