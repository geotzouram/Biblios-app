import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Mail, Check, DollarSign } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { TID } from "../constants/testIds";

export default function PublicNewsletter() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [creator, setCreator] = useState(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState(""); // "", "subscribed-free", "paid-pending", "paid-success"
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

  // Handle Stripe return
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
          // Remove session_id from URL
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-20 lg:py-32">
        <div className="flex items-center gap-2 mb-12">
          <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
            <Mail className="h-4 w-4" />
          </div>
          <span className="font-display text-sm font-medium tracking-tight">{creator.newsletter_name}</span>
        </div>

        <p className="overline mb-6">A newsletter by {creator.name}</p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium leading-[1.05]">
          {creator.newsletter_name}
        </h1>
        {creator.newsletter_description && (
          <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed">
            {creator.newsletter_description}
          </p>
        )}
        <p className="mt-8 overline">{creator.subscriber_count} subscribers</p>

        {/* Success states */}
        {status === "subscribed-free" && (
          <div data-testid={TID.publicSuccess} className="mt-12 border border-border rounded-md p-6 bg-accent/30">
            <Check className="h-5 w-5 text-foreground" />
            <p className="mt-3 font-display text-xl tracking-tight font-medium">You're in.</p>
            <p className="mt-2 text-sm text-muted-foreground">Welcome to {creator.newsletter_name}. Check your inbox.</p>
          </div>
        )}
        {status === "paid-success" && (
          <div data-testid={TID.publicSuccess} className="mt-12 border border-border rounded-md p-6 bg-accent/30">
            <Check className="h-5 w-5 text-foreground" />
            <p className="mt-3 font-display text-xl tracking-tight font-medium">Welcome to the paid tier.</p>
            <p className="mt-2 text-sm text-muted-foreground">Your subscription is active. Enjoy every issue.</p>
          </div>
        )}
        {status === "paid-pending" && (
          <p className="mt-8 text-sm text-muted-foreground">Confirming payment…</p>
        )}

        {/* Subscribe form */}
        {!status && (
          <form onSubmit={subscribeFree} className="mt-12 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                data-testid={TID.publicSubscribeName}
                className="px-3 py-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                data-testid={TID.publicSubscribeEmail}
                className="px-3 py-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                data-testid={TID.publicSubscribeFree}
                className="flex-1 px-5 py-3 rounded-md bg-foreground text-background font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                Subscribe free
              </button>
              {creator.paid_enabled && (
                <button
                  type="button"
                  onClick={subscribePaid}
                  disabled={loading}
                  data-testid={TID.publicSubscribePaid}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border-2 border-foreground font-medium hover:bg-foreground hover:text-background transition-colors disabled:opacity-60"
                >
                  <DollarSign className="h-4 w-4" />
                  Go paid · ${creator.paid_price}/mo
                </button>
              )}
            </div>
          </form>
        )}

        <footer className="mt-32 pt-8 border-t border-border flex justify-between text-xs text-muted-foreground">
          <span>Powered by Newsletter OS</span>
          <a href="/" className="hover:text-foreground transition-colors">newsletteros.com</a>
        </footer>
      </div>
    </div>
  );
}
