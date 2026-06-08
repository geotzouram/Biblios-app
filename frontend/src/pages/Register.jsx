import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowRight } from "lucide-react";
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
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
            <Mail className="h-4 w-4" />
          </div>
          <span className="font-display font-medium tracking-tight">Newsletter<span className="font-serif-editorial">os</span></span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Log in</Link>
        </div>
      </header>

      <div className="grid lg:grid-cols-2 max-w-5xl mx-auto px-6 py-16 lg:py-24 gap-16 items-start">
        {/* Editorial side */}
        <div className="hidden lg:block sticky top-24">
          <p className="overline mb-4">Get started — free</p>
          <h2 className="font-display text-5xl tracking-tighter font-medium leading-[1.05]">
            Your first issue
            <br />
            ships in an
            <br />
            <span className="font-serif-editorial font-normal">afternoon.</span>
          </h2>
          <ul className="mt-10 space-y-4 text-sm">
            {[
              "Unlimited subscribers, unlimited sends",
              "Distraction-free editor with templates",
              "Stripe checkout for paid newsletters",
              "Public subscription page included",
            ].map((x, i) => (
              <li key={x} className="flex items-start gap-3 text-muted-foreground">
                <span className="font-mono text-[10px] mt-1 text-foreground/60">0{i + 1}</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="w-full max-w-md">
          <p className="overline mb-3 lg:hidden">Get started — free</p>
          <h1 className="font-display text-4xl tracking-tighter font-medium lg:hidden">Create your newsletter</h1>
          <h1 className="font-display text-2xl tracking-tight font-medium hidden lg:block">Create your account</h1>
          <p className="text-sm text-muted-foreground mt-2">Free forever, no credit card required.</p>

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Your name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid={TID.registerName}
                className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Newsletter name</span>
              <input
                value={newsletterName}
                onChange={(e) => setNewsletterName(e.target.value)}
                data-testid={TID.registerNewsletter}
                placeholder="e.g. The Weekly Brief"
                className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm placeholder:text-muted-foreground/50"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid={TID.registerEmail}
                placeholder="you@example.com"
                className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm placeholder:text-muted-foreground/50"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold tracking-[0.18em] uppercase text-muted-foreground">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid={TID.registerPassword}
                placeholder="At least 6 characters"
                className="mt-2 w-full px-3 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring text-sm placeholder:text-muted-foreground/50"
              />
            </label>
          </div>

          {error && (
            <p data-testid={TID.registerError} className="mt-4 text-sm text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid={TID.registerSubmit}
            className="mt-8 group w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {loading ? "Creating…" : (<>Create newsletter <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>)}
          </button>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" data-testid={TID.switchToLogin} className="text-foreground underline underline-offset-4 decoration-foreground/40 hover:decoration-foreground transition-colors">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
