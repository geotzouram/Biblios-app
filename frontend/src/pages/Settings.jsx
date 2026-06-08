import { useEffect, useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { TID } from "../constants/testIds";

export default function Settings() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    newsletter_name: "",
    newsletter_slug: "",
    newsletter_description: "",
    paid_enabled: false,
    paid_price: 5,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        newsletter_name: user.newsletter_name || "",
        newsletter_slug: user.newsletter_slug || "",
        newsletter_description: user.newsletter_description || "",
        paid_enabled: !!user.paid_enabled,
        paid_price: user.paid_price ?? 5,
      });
    }
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/settings", {
        ...form,
        paid_price: parseFloat(form.paid_price),
      });
      await refresh();
      toast.success("Settings saved");
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const publicUrl = `${window.location.origin}/n/${form.newsletter_slug || user?.newsletter_slug || ""}`;

  return (
    <div className="p-6 lg:p-10 max-w-3xl">
      <p className="overline mb-3">Settings</p>
      <h1 className="font-display text-3xl tracking-tighter font-medium">
        Your <span className="font-serif-editorial font-normal">newsletter</span>
      </h1>
      <p className="text-sm text-muted-foreground mt-2">Configure your public-facing page and monetization.</p>

      <form onSubmit={save} className="mt-10 space-y-10">
        {/* Public page link */}
        <div className="border border-border rounded-md p-5 bg-accent/30">
          <p className="overline mb-2">Your public page</p>
          <div className="flex items-center gap-2 mt-2">
            <code data-testid={TID.settingsPublicLink} className="flex-1 text-xs sm:text-sm font-mono truncate">
              {publicUrl}
            </code>
            <button
              type="button"
              onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success("Copied"); }}
              className="p-2 rounded-md border border-border hover:bg-background transition-colors"
              aria-label="Copy link"
            >
              <Copy className="h-4 w-4" />
            </button>
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-md border border-border hover:bg-background transition-colors"
              aria-label="Open"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Basic */}
        <section className="space-y-4">
          <p className="overline">Basic</p>
          <label className="block">
            <span className="text-sm font-medium">Newsletter name</span>
            <input
              required
              value={form.newsletter_name}
              onChange={(e) => setForm({ ...form, newsletter_name: e.target.value })}
              data-testid={TID.settingsNewsletterName}
              className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">URL slug</span>
            <input
              required
              value={form.newsletter_slug}
              onChange={(e) => setForm({ ...form, newsletter_slug: e.target.value })}
              data-testid={TID.settingsSlug}
              className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span className="text-xs text-muted-foreground mt-1 block">
              Appears as {window.location.origin}/n/<strong>your-slug</strong>
            </span>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Description</span>
            <textarea
              value={form.newsletter_description}
              onChange={(e) => setForm({ ...form, newsletter_description: e.target.value })}
              data-testid={TID.settingsDescription}
              rows={3}
              className="mt-2 w-full px-3 py-2.5 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              placeholder="What's this newsletter about?"
            />
          </label>
        </section>

        {/* Monetization */}
        <section className="space-y-4 border-t border-border pt-10">
          <p className="overline">Monetization</p>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span>
              <span className="text-sm font-medium block">Enable paid subscription</span>
              <span className="text-xs text-muted-foreground mt-1 block">Readers pay via Stripe to unlock paid tier.</span>
            </span>
            <input
              type="checkbox"
              checked={form.paid_enabled}
              onChange={(e) => setForm({ ...form, paid_enabled: e.target.checked })}
              data-testid={TID.settingsPaidToggle}
              className="h-5 w-5 accent-foreground"
            />
          </label>
          {form.paid_enabled && (
            <label className="block">
              <span className="text-sm font-medium">Monthly price (USD)</span>
              <input
                type="number"
                step="0.50"
                min="1"
                value={form.paid_price}
                onChange={(e) => setForm({ ...form, paid_price: e.target.value })}
                data-testid={TID.settingsPaidPrice}
                className="mt-2 w-32 px-3 py-2.5 rounded-md border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          )}
        </section>

        <button
          type="submit"
          disabled={saving}
          data-testid={TID.settingsSave}
          className="px-5 py-2.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
