import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Mail, Check, ArrowRight } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { TID } from "../constants/testIds";

export default function PublicNewsletter() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [creator, setCreator] = useState(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/public/creator/${slug}`);
        setCreator(data);
      } catch (err) {
        setError(formatApiError(err));
      }
    })();
  }, [slug]);

  useEffect(() => {
    const sid = params.get("session_id");
    if (!sid) return;
    let attempts = 0;
    let cancelled = false;
    const poll = async () => {
      attempts++;
      try {
        const { data } = await api.get(`/public/checkout/status/${sid}`);
        if (cancelled) return;
        if (data.payment_status === "paid") {
          setStatus("paid-success");
          params.delete("session_id");
          setParams(params, { replace: true });
          return;
        }
        if (data.status === "expired") {
          setStatus("");
          setError("Payment expired. Please try again.");
          return;
        }
        if (attempts < 8) {
          setStatus("paid-pending");
          setTimeout(poll, 2000);
        } else {
          setStatus("");
          setError("Payment status check timed out.");
        }
      } catch {
        if (attempts < 5) setTimeout(poll, 2000);
      }
    };
    poll();
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, []);

  const subscribeFree = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post(`/public/creator/${slug}/subscribe`, { email, name });
      setStatus("subscribed-free");
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const subscribePaid = async () => {
    if (!email) {
      setError("Enter your email first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(`/public/checkout/start`, {
        creator_slug: slug,
        subscriber_email: email,
        subscriber_name: name,
        origin_url: window.location.origin,
      });
      window.location.href = data.url;
    } catch (err) {
      setError(formatApiError(err));
      setLoading(false);
    }
  };

  if (!creator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">{error || "Loading…"}</p>
      </div>
    );
  }

  const issueCount = Math.max(1, Math.floor((creator.subscriber_count || 0) / 8) + 12);

  return (
    <div className="min-h-screen bg-background text-foreground grain relative">
      <header className="border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
            <span className="font-display font-medium tracking-tight">{creator.newsletter_name}</span>
          </div>
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5">
            Powered by <span className="font-display font-medium text-foreground">Newsletter<span className="font-serif-editorial">os</span></span>
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-20 lg:py-32">
        <div className="reveal reveal-1 flex items-center gap-4 mb-10 text-[11px] tracking-[0.22em] uppercase font-bold text-muted-foreground">
          <span>Issue {issueCount}</span>
          <span className="h-px flex-1 bg-border" />
          <span>{creator.subscriber_count} subscribers</span>
        </div>

        <p className="reveal reveal-2 overline mb-6">A newsletter by {creator.name}</p>
        <h1 className="reveal reveal-2 font-display text-5xl sm:text-6xl lg:text-7xl tracking-tighter font-medium leading-[0.98]">
          {creator.newsletter_name}
        </h1>
        {creator.newsletter_description && (
          <p className="reveal reveal-3 mt-8 text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl">
            {creator.newsletter_description}
          </p>
        )}

        {/* Success states */}
        {status === "subscribed-free" && (
          <div data-testid={TID.publicSuccess} className="reveal reveal-4 mt-16 border-l-2 border-foreground pl-6 py-2">
            <p className="overline mb-2">You're in</p>
            <p className="font-display text-2xl tracking-tight font-medium">
              Welcome to <span className="font-serif-editorial font-normal">{creator.newsletter_name}</span>.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Check your inbox — we sent a hello.</p>
          </div>
        )}
        {status === "paid-success" && (
          <div data-testid={TID.publicSuccess} className="reveal reveal-4 mt-16 border-l-2 border-foreground pl-6 py-2">
            <p className="overline mb-2">Paid tier active</p>
            <p className="font-display text-2xl tracking-tight font-medium">
              Welcome to the <span className="font-serif-editorial font-normal">paid tier</span>.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Your subscription is active. Enjoy every issue.</p>
          </div>
        )}
        {status === "paid-pending" && (
          <p className="reveal mt-8 text-sm text-muted-foreground">Confirming payment…</p>
        )}

        {/* Subscribe form */}
        {!status && (
          <form onSubmit={subscribeFree} className="reveal reveal-4 mt-16 border-t border-border pt-12">
            <p className="overline mb-6">Subscribe</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                data-testid={TID.publicSubscribeName}
                className="px-3 py-3.5 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground/60"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                data-testid={TID.publicSubscribeEmail}
                className="px-3 py-3.5 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground/60"
              />
            </div>

            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                data-testid={TID.publicSubscribeFree}
                className="group flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                Subscribe — free
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              {creator.paid_enabled && (
                <button
                  type="button"
                  onClick={subscribePaid}
                  disabled={loading}
                  data-testid={TID.publicSubscribePaid}
                  className="group flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border-2 border-foreground font-medium hover:bg-foreground hover:text-background transition-colors disabled:opacity-60"
                >
                  <span>Go paid</span>
                  <span className="font-serif-editorial font-normal">·</span>
                  <span>${creator.paid_price}/mo</span>
                </button>
              )}
            </div>

            {creator.paid_enabled && (
              <div className="mt-6 border border-border rounded-md p-4 bg-secondary/40">
                <p className="overline mb-3">Paid tier includes</p>
                <ul className="space-y-2 text-sm">
                  {[
                    "Every paid issue, straight to your inbox",
                    "Access to the full archive",
                    "Cancel anytime, no questions asked",
                  ].map((x) => (
                    <li key={x} className="flex items-center gap-2.5 text-muted-foreground">
                      <Check className="h-3.5 w-3.5 text-foreground" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        )}

        <footer className="mt-32 pt-8 border-t border-border flex justify-between text-xs text-muted-foreground">
          <span>{creator.subscriber_count} readers and counting</span>
          <Link to="/" className="hover:text-foreground transition-colors">
            Start your own →
          </Link>
        </footer>
      </div>
    </div>
  );
}
