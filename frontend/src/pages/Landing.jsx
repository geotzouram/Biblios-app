import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Mail, Users, BarChart3, DollarSign, Send, Sparkles, Tag, Check, MailOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";
import { TID } from "../constants/testIds";

export default function Landing() {
  const { user } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Announcement marquee */}
      <div className="border-b border-border bg-foreground text-background overflow-hidden">
        <div className="flex whitespace-nowrap marquee py-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex shrink-0 items-center gap-12 px-6 text-[11px] tracking-[0.22em] uppercase font-medium">
              <span>Newsletter OS v1.0 — now in public beta</span>
              <span className="opacity-50">◆</span>
              <span>0% platform fee · keep 100% of revenue</span>
              <span className="opacity-50">◆</span>
              <span>Built for writers, not marketers</span>
              <span className="opacity-50">◆</span>
              <span>Free forever · upgrade when you're ready</span>
              <span className="opacity-50">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" data-testid={TID.navLogo} className="flex items-center gap-2.5 group">
            <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center group-hover:rotate-3 transition-transform">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-display font-medium tracking-tight">Newsletter<span className="font-serif-editorial">os</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#editor" className="hover:text-foreground transition-colors">Editor</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <Link to="/n/admin" className="hover:text-foreground transition-colors">Live demo</Link>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <button
                onClick={() => nav("/app")}
                className="text-sm px-4 py-2 rounded-md bg-foreground text-background hover:opacity-90 transition-opacity"
                data-testid="nav-dashboard-link"
              >
                Open studio
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  data-testid={TID.navLogin}
                  className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition-colors"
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
      <section className="relative overflow-hidden border-b border-border grain">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-12 lg:pt-28 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-7">
              <div className="reveal reveal-1 inline-flex items-center gap-2 border border-border bg-background rounded-full px-3 py-1 mb-8 text-[11px] tracking-[0.18em] uppercase font-medium">
                <Sparkles className="h-3 w-3" />
                A studio for independent writers
              </div>
              <h1 className="reveal reveal-2 font-display text-[44px] sm:text-6xl lg:text-7xl tracking-tighter font-medium leading-[0.98]">
                Write. Send.
                <br />
                Get <span className="font-serif-editorial font-normal">paid</span><span className="text-foreground">.</span>
              </h1>
              <p className="reveal reveal-3 mt-8 text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Newsletter OS gives independent writers everything to run a paid publication —
                a distraction-free editor, subscriber lists, segments, analytics, and Stripe
                checkout. <span className="text-foreground">No bloat. No middlemen.</span>
              </p>
              <div className="reveal reveal-4 mt-10 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/signup"
                  data-testid={TID.heroCta}
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-all"
                >
                  Start your newsletter
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  to="/n/admin"
                  data-testid={TID.heroSecondary}
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-border hover:bg-accent transition-colors"
                >
                  See a live page
                  <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
              <div className="reveal reveal-5 mt-12 flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex -space-x-2">
                  {["a", "b", "c", "d"].map((k, i) => (
                    <div key={k} className="h-7 w-7 rounded-full border-2 border-background bg-gradient-to-br"
                      style={{
                        backgroundImage: `linear-gradient(135deg, hsl(${(i * 70 + 20)} 70% 50%), hsl(${(i * 70 + 80)} 60% 30%))`
                      }}
                    />
                  ))}
                </div>
                <span className="ml-2">Trusted by writers shipping every week</span>
              </div>
            </div>

            {/* Product mockup */}
            <div className="lg:col-span-5 reveal reveal-3">
              <ProductMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-border bg-foreground text-background">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { k: "0%", v: "platform fee" },
            { k: "5 min", v: "to first send" },
            { k: "∞", v: "subscribers" },
            { k: "100%", v: "of revenue, yours" },
          ].map((s, i) => (
            <div key={s.v} className={i > 0 ? "md:border-l md:border-background/15 md:pl-8" : ""}>
              <div className="font-display text-3xl sm:text-4xl tracking-tighter font-medium">{s.k}</div>
              <div className="text-xs text-background/60 mt-2 tracking-wide">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features — Bento */}
      <section id="features" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-32">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-16">
            <div className="max-w-2xl">
              <p className="overline mb-4">What's inside</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tighter font-medium">
                A studio that does the
                <span className="font-serif-editorial font-normal"> writing </span>
                work — not the busywork.
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              Everything you need to start, grow, and monetize a newsletter. Nothing you don't.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {/* Big feature — editor */}
            <div id="editor" className="md:col-span-4 md:row-span-2 border border-border rounded-lg p-8 lg:p-10 bg-card relative overflow-hidden ring-hover">
              <p className="overline">01 · Editor</p>
              <h3 className="mt-4 font-display text-2xl sm:text-3xl tracking-tight font-medium max-w-md">
                A canvas for prose, not a CMS.
              </h3>
              <p className="mt-3 text-sm text-muted-foreground max-w-md">
                Generous whitespace. No template prison. Just you, your words, and a single subject line.
              </p>
              <div className="mt-8 border border-border rounded-md bg-background p-6 lg:p-8">
                <div className="text-xs text-muted-foreground mb-2 font-mono">SUBJECT</div>
                <div className="font-display text-xl sm:text-2xl tracking-tight font-medium">
                  On working alone, and the quiet weeks that follow
                </div>
                <div className="mt-5 border-t border-border pt-5 text-sm text-muted-foreground leading-relaxed">
                  I've been thinking about <em>silence</em> lately — the kind that arrives
                  the day after a launch. The inbox empties. The shipping stops. Then…
                  <span className="inline-block w-px h-4 bg-foreground align-middle ml-1 animate-pulse" />
                </div>
              </div>
            </div>

            <FeatureCard icon={Users} kicker="02 · Audience" title="Subscriber lists" body="Import CSV. Tag, segment, manage status — without spreadsheets." />
            <FeatureCard icon={Tag} kicker="03 · Segments" title="Send precisely" body="Hit only readers tagged 'paid' or 'beta'. No blast-to-all anxiety." />
            <FeatureCard icon={BarChart3} kicker="04 · Insights" title="Honest metrics" body="Open rate, click rate, unsubscribes. Just the signals you act on." />
            <FeatureCard icon={DollarSign} kicker="05 · Monetize" title="Stripe checkout" body="Flip a switch. Set a price. Readers pay. You keep all of it." accent />
          </div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="border-b border-border bg-secondary/40">
        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-32 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="overline mb-4">Inside the studio</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tighter font-medium">
              Numbers you actually
              <span className="font-serif-editorial font-normal"> read</span>.
            </h2>
            <p className="mt-6 text-base text-muted-foreground leading-relaxed">
              No dashboards full of charts you ignore. Four stats, one glance, every week.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {[
                "Subscribers — total and paid",
                "Open rate, averaged over all sends",
                "Click rate and unsubscribes",
                "Monthly revenue from your paid tier",
              ].map((x) => (
                <li key={x} className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-foreground text-background flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3" />
                  </div>
                  <span className="text-muted-foreground">{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <DashboardMockup />
        </div>
      </section>

      {/* Pricing strip */}
      <section id="pricing" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-24 lg:py-32">
          <div className="flex flex-col items-center text-center">
            <p className="overline mb-4">Pricing</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tighter font-medium max-w-2xl">
              Free until you charge.
              <span className="font-serif-editorial font-normal"> Always</span> 0%.
            </h2>
            <p className="mt-6 text-base text-muted-foreground max-w-md">
              Start free. When you turn on paid subscriptions, we never take a cut. Stripe's
              standard fees apply, that's it.
            </p>
            <div className="mt-12 grid sm:grid-cols-2 gap-4 w-full max-w-2xl">
              <div className="border border-border rounded-lg p-8 text-left bg-background ring-hover">
                <p className="overline">Free forever</p>
                <div className="mt-4 font-display text-4xl tracking-tighter font-medium">$0</div>
                <p className="mt-3 text-sm text-muted-foreground">Unlimited subscribers, unlimited sends. Bring your own audience.</p>
              </div>
              <div className="border-2 border-foreground rounded-lg p-8 text-left bg-foreground text-background ring-hover">
                <p className="text-[10px] tracking-[0.22em] uppercase font-bold opacity-70">Paid newsletters</p>
                <div className="mt-4 font-display text-4xl tracking-tighter font-medium">0%</div>
                <p className="mt-3 text-sm opacity-70">Charge readers a monthly fee. Keep every dollar. Stripe fees apply.</p>
              </div>
            </div>
            <Link
              to="/signup"
              className="mt-12 group inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity"
              data-testid="cta-strip-signup"
            >
              Create your newsletter
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <p className="mt-4 text-xs text-muted-foreground">No card required.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-foreground text-background">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid sm:grid-cols-4 gap-8">
            <div className="sm:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-md bg-background text-foreground flex items-center justify-center">
                  <Mail className="h-4 w-4" />
                </div>
                <span className="font-display font-medium tracking-tight">Newsletter<span className="font-serif-editorial">os</span></span>
              </div>
              <p className="mt-6 max-w-sm text-sm text-background/60 leading-relaxed">
                A focused studio for writers who'd rather ship than configure.
              </p>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase font-bold opacity-70 mb-4">Product</p>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="text-background/80 hover:text-background">Features</a></li>
                <li><a href="#editor" className="text-background/80 hover:text-background">Editor</a></li>
                <li><a href="#pricing" className="text-background/80 hover:text-background">Pricing</a></li>
                <li><Link to="/n/admin" className="text-background/80 hover:text-background">Live demo</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase font-bold opacity-70 mb-4">Account</p>
              <ul className="space-y-2 text-sm">
                <li><Link to="/login" className="text-background/80 hover:text-background">Log in</Link></li>
                <li><Link to="/signup" className="text-background/80 hover:text-background">Sign up</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-16 pt-6 border-t border-background/15 flex justify-between text-xs text-background/50">
            <span>© {new Date().getFullYear()} Newsletter OS</span>
            <span className="font-mono">v1.0 — public beta</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, kicker, title, body, accent }) {
  return (
    <div className={`md:col-span-2 border rounded-lg p-7 ring-hover ${accent ? "border-foreground bg-foreground text-background" : "border-border bg-card"}`}>
      <div className="flex items-center justify-between">
        <p className={`text-[10px] tracking-[0.22em] uppercase font-bold ${accent ? "opacity-70" : "text-muted-foreground"}`}>{kicker}</p>
        <Icon className="h-4 w-4 opacity-80" />
      </div>
      <h3 className="mt-5 font-display text-lg tracking-tight font-medium">{title}</h3>
      <p className={`mt-2 text-sm leading-relaxed ${accent ? "opacity-70" : "text-muted-foreground"}`}>{body}</p>
    </div>
  );
}

function ProductMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 bg-gradient-to-br from-foreground/5 to-transparent rounded-2xl blur-xl -z-10" />
      <div className="border border-border rounded-xl bg-card shadow-sm overflow-hidden">
        {/* Window chrome */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border bg-secondary/40">
          <div className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <div className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <div className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <div className="ml-3 text-[10px] font-mono text-muted-foreground">newsletteros.com/app</div>
        </div>
        {/* Content */}
        <div className="grid grid-cols-12 min-h-[360px]">
          {/* Sidebar */}
          <div className="col-span-3 border-r border-border p-3 space-y-1 bg-secondary/30">
            <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground px-2 pb-1">Studio</div>
            {[
              ["Write", true],
              ["Audience", false],
              ["Insights", false],
              ["Settings", false],
            ].map(([l, on]) => (
              <div key={l} className={`text-[11px] px-2 py-1.5 rounded ${on ? "bg-foreground text-background" : "text-muted-foreground"}`}>
                {l}
              </div>
            ))}
          </div>
          {/* Main */}
          <div className="col-span-9 p-5">
            <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Welcome back</div>
            <div className="mt-1 font-display text-lg tracking-tight font-medium">Tuesday, week 12</div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <MiniStat label="Subscribers" value="2,847" sub="+ 42 this week" />
              <MiniStat label="Open rate" value="48.3%" sub="↑ 2.1pt" />
              <MiniStat label="Click rate" value="9.7%" sub="↑ 0.4pt" />
              <MiniStat label="MRR" value="$1,420" sub="284 paid" />
            </div>
            <div className="mt-4 border border-border rounded p-3 flex items-center gap-3">
              <MailOpen className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium truncate">Issue 47 — on writing alone</div>
                <div className="text-[9px] text-muted-foreground">Sent yesterday · 1,372 opens</div>
              </div>
              <div className="text-[9px] font-bold tracking-wider text-muted-foreground ml-auto">SENT</div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-4 -right-4 border border-border bg-card rounded-md px-3 py-2 shadow-sm hidden sm:flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-foreground animate-pulse" />
        <span className="text-[10px] font-mono">Issue 48 — draft</span>
      </div>
    </div>
  );
}

function DashboardMockup() {
  return (
    <div className="relative">
      <div className="border border-border rounded-lg bg-background overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="overline mb-2">Studio</div>
          <div className="font-display text-xl tracking-tight font-medium">Welcome back.</div>
        </div>
        <div className="grid grid-cols-2 gap-px bg-border">
          {[
            { l: "Subscribers", v: "2,847", s: "284 paid" },
            { l: "Open rate", v: "48.3%", s: "47 sent" },
            { l: "Click rate", v: "9.7%", s: "12 unsubs" },
            { l: "Monthly revenue", v: "$1,420", s: "paid tier" },
          ].map((x) => (
            <div key={x.l} className="bg-background p-5">
              <div className="overline">{x.l}</div>
              <div className="mt-3 font-display text-2xl tracking-tighter font-medium">{x.v}</div>
              <div className="text-[10px] text-muted-foreground mt-1">{x.s}</div>
            </div>
          ))}
        </div>
        <div className="p-5">
          <div className="overline mb-3">Recent campaigns</div>
          {[
            ["On working alone", "Sent · 1,372 opens"],
            ["The quiet week", "Sent · 1,206 opens"],
            ["Issue 48", "Draft"],
          ].map(([t, s]) => (
            <div key={t} className="flex items-center justify-between py-2.5 border-b border-border last:border-b-0">
              <div>
                <div className="text-xs font-medium">{t}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{s}</div>
              </div>
              <Send className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, sub }) {
  return (
    <div className="border border-border rounded p-2.5">
      <div className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="font-display text-base tracking-tight font-medium mt-0.5">{value}</div>
      <div className="text-[9px] text-muted-foreground">{sub}</div>
    </div>
  );
}
