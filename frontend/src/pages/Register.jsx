import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { TID } from "../constants/testIds";
import ThemeToggle from "../components/ThemeToggle";

export default function Register() {
  const [name, setName] = useState("");
  const [newsletterName, setNewsletterName] = useState("");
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
      const { data } = await api.post("/auth/register", {
        name,
        email,
        password,
        newsletter_name: newsletterName || `${name}'s Newsletter`,
      });
      setUser(data.user);
      nav("/app");
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between p-6 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
            <Mail className="h-4 w-4" />
          </div>
          <span className="font-display font-medium tracking-tight">Newsletter OS</span>
        </Link>
        <ThemeToggle />
      </header>

      <div className="flex items-center justify-center p-6 py-16">
        <form onSubmit={submit} className="w-full max-w-md">
          <p className="overline mb-3">Get started</p>
          <h1 className="font-display text-3xl tracking-tight font-medium">Create your newsletter</h1>
          <p className="text-sm text-muted-foreground mt-2">Free forever, no credit card required.</p>

          <div className="mt-8 space-y-4">
            <label className="block">
              <span className="text-sm font-medium">Your name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid={TID.registerName}
                className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Newsletter name</span>
              <input
                value={newsletterName}
                onChange={(e) => setNewsletterName(e.target.value)}
                data-testid={TID.registerNewsletter}
                placeholder="e.g. The Weekly Brief"
                className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid={TID.registerEmail}
                className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid={TID.registerPassword}
                className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
              <span className="text-xs text-muted-foreground mt-1 block">Minimum 6 characters</span>
            </label>
          </div>

          {error && (
            <p data-testid={TID.registerError} className="mt-4 text-sm text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid={TID.registerSubmit}
            className="mt-6 w-full px-4 py-2.5 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {loading ? "Creating…" : "Create newsletter"}
          </button>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" data-testid={TID.switchToLogin} className="text-foreground underline underline-offset-4">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
