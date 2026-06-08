import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { TID } from "../constants/testIds";
import ThemeToggle from "../components/ThemeToggle";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setUser(data.user);
      nav("/app");
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      <div className="hidden lg:block border-r border-border relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1508780709619-79562169bc64?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTV8MHwxfHNlYXJjaHwxfHxjb250ZW50JTIwY3JlYXRvciUyMHR5cGluZ3xlbnwwfHx8fDE3ODA5MTA5NDJ8MA&ixlib=rb-4.1.0&q=85"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-foreground/30" />
        <div className="absolute bottom-12 left-12 right-12 text-background">
          <p className="overline opacity-80 mb-4" style={{ color: "inherit" }}>Newsletter OS</p>
          <p className="font-display text-3xl tracking-tight font-medium leading-tight">
            "The cleanest editor I've used. I shipped my first paid issue in an afternoon."
          </p>
        </div>
      </div>

      <div className="flex flex-col">
        <header className="flex items-center justify-between p-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-display font-medium tracking-tight">Newsletter OS</span>
          </Link>
          <ThemeToggle />
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <form onSubmit={submit} className="w-full max-w-sm">
            <p className="overline mb-3">Welcome back</p>
            <h1 className="font-display text-3xl tracking-tight font-medium">Log in to your studio</h1>

            <div className="mt-10 space-y-4">
              <label className="block">
                <span className="text-sm font-medium">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid={TID.loginEmail}
                  className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid={TID.loginPassword}
                  className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                />
              </label>
            </div>

            {error && (
              <p data-testid={TID.loginError} className="mt-4 text-sm text-destructive">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              data-testid={TID.loginSubmit}
              className="mt-6 w-full px-4 py-2.5 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>

            <p className="mt-8 text-sm text-muted-foreground">
              No account yet?{" "}
              <Link
                to="/signup"
                data-testid={TID.switchToRegister}
                className="text-foreground underline underline-offset-4"
              >
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
