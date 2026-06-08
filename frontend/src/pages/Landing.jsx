import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail, Users, BarChart3, DollarSign, Send, Palette } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";
import { TID } from "../constants/testIds";

export default function Landing() {
  const { user } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" data-testid={TID.navLogo} className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-display font-medium tracking-tight">Newsletter OS</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <button
                onClick={() => nav("/app")}
                className="text-sm px-4 py-2 rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
                data-testid="nav-dashboard-link"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  data-testid={TID.navLogin}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  data-testid={TID.navSignup}
                  className="text-sm px-4 py-2 rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
                >
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-32 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="overline mb-6">A newsletter OS for independent writers</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium leading-[1.05]">
              Write. Send.
              <br />
              <span className="text-muted-foreground">Get paid.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
              Everything you need to grow a paid newsletter — subscriber lists,
              a clean editor, segments, analytics, and Stripe checkout, all in one place.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link
                to="/signup"
                data-testid={TID.heroCta}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
              >
                Start your newsletter
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/n/admin"
                data-testid={TID.heroSecondary}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md border border-border hover:bg-accent transition-colors"
              >
                See a live page
              </Link>
            </div>
            <div className="mt-10 flex gap-8 text-sm">
              <div>
                <div className="font-display font-medium text-2xl tracking-tight">0%</div>
                <div className="text-xs text-muted-foreground mt-1">platform fee</div>
              </div>
              <div className="border-l border-border pl-8">
                <div className="font-display font-medium text-2xl tracking-tight">5 min</div>
                <div className="text-xs text-muted-foreground mt-1">to first send</div>
              </div>
              <div className="border-l border-border pl-8">
                <div className="font-display font-medium text-2xl tracking-tight">∞</div>
                <div className="text-xs text-muted-foreground mt-1">subscribers</div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 relative">
            <div className="border border-border rounded-md overflow-hidden bg-muted/30">
              <img
                src="https://images.unsplash.com/photo-1558478551-1a378f63328e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGVzayUyMHdvcmtzcGFjZXxlbnwwfHx8fDE3ODA5MTA5NDF8MA&ixlib=rb-4.1.0&q=85"
                alt="Minimalist workspace"
                className="w-full h-[420px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <p className="overline mb-4">What's inside</p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium max-w-2xl">
            A studio that does the writing work, not the busywork.
          </h2>
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
            {[
              { icon: Palette, title: "Distraction-free editor", body: "A Notion-flavored writing surface. Type, format, ship." },
              { icon: Users, title: "Subscriber lists", body: "Import CSV, segment by tag, manage status, all in one table." },
              { icon: Send, title: "One-click campaigns", body: "Pick a segment, write, send. Track opens and clicks instantly." },
              { icon: BarChart3, title: "Insights that matter", body: "Open rates, click rates, unsubscribes. No vanity metrics." },
              { icon: DollarSign, title: "Stripe monetization", body: "Charge for paid newsletters with a hosted Stripe checkout." },
              { icon: Mail, title: "Public landing page", body: "Each creator gets a clean, brand-aligned subscription page." },
            ].map((f) => (
              <div key={f.title} className="bg-background p-8">
                <f.icon className="h-5 w-5 text-foreground" />
                <h3 className="mt-6 font-display font-medium text-lg tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium">
              Ready when your readers are.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Start free. Bring your list. Send your first issue today.
            </p>
          </div>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
            data-testid="cta-strip-signup"
          >
            Create your newsletter <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 flex justify-between text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} Newsletter OS</span>
        <span className="font-mono">v1.0</span>
      </footer>
    </div>
  );
}
