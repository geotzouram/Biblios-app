import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowRight } from "lucide-react";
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
    <div className="min-h-screen bg-background grid lg:grid-cols-5">
      {/* Editorial canvas */}
      <div className="hidden lg:flex lg:col-span-2 relative bg-foreground text-background p-12 flex-col justify-between overflow-hidden">
        <div className="grain absolute inset-0" />
        <Link to="/" className="relative flex items-center gap-2.5 z-10">
          <div className="h-7 w-7 rounded-md bg-background text-foreground flex items-center justify-center">
            <Mail className="h-4 w-4" />
          </div>
          <span className="font-display font-medium tracking-tight">Newsletter<span className="font-serif-editorial">os</span></span>
        </Link>

        <div className="relative z-10">
          <p className="text-[10px] tracking-[0.22em] uppercase font-bold opacity-50 mb-6">Issue 12 — on returning</p>
          <blockquote className="font-display text-3xl xl:text-4xl tracking-tighter font-medium leading-tight">
            The cleanest editor I've used.
            <br />
            <span className="font-serif-editorial font-normal opacity-90">I shipped my first paid issue</span>
            <br />
            in an afternoon.
          </blockquote>
          <p className="mt-6 text-sm opacity-60">— Eli, indie writer · 1,840 subscribers</p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase font-bold opacity-50">
          <span>Studio · v1.0</span>
          <span>—</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Form */}
      <div className="lg:col-span-3 flex flex-col">
        <header className="flex items-center justify-between p-6 lg:hidden">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-display font-medium tracking-tight">Newsletter<span className="font-serif-editorial">os</span></span>
          </Link>
          <ThemeToggle />
        </header>

        <div className="hidden lg:flex justify-end p-6">
          <ThemeToggle />
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          <form onSubmit={submit} className="w-full max-w-sm">
            <p className="overline mb-3">Welcome back</p>
            <h1 className="font-display text-4xl tracking-tighter font-medium leading-tight">
              Log in to your <span className="font-serif-editorial font-normal">studio</span>.
            </h1>

            <div className="mt-10 space-y-5">
              <label className="block">
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid={TID.loginEmail}
                  placeholder="you@example.com"
                  className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm placeholder:text-muted-foreground/50"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid={TID.loginPassword}
                  placeholder="••••••••"
                  className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm placeholder:text-muted-foreground/50"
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
              className="mt-8 group w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? "Signing in…" : (<>Sign in <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>)}
            </button>

            <p className="mt-8 text-sm text-muted-foreground">
              No account yet?{" "}
              <Link
                to="/signup"
                data-testid={TID.switchToRegister}
                className="text-foreground underline underline-offset-4 decoration-foreground/40 hover:decoration-foreground transition-colors"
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
