import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, BarChart3 } from "lucide-react";
import { api } from "../lib/api";

export default function Insights() {
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const [c, s] = await Promise.all([
        api.get("/campaigns"),
        api.get("/analytics/overview"),
      ]);
      setCampaigns(c.data);
      setStats(s.data);
    })();
  }, []);

  const sent = campaigns.filter((c) => c.status === "sent");

  return (
    <div className="p-6 lg:p-10 max-w-6xl">
      <div className="flex items-start justify-between mb-10">
        <div>
          <p className="overline mb-3">Insights</p>
          <h1 className="font-display text-3xl tracking-tighter font-medium">
            Campaign <span className="font-serif-editorial font-normal">performance</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-2">All sent campaigns and their metrics.</p>
        </div>
        <Link
          to="/app/campaigns/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
          data-testid="insights-new-campaign-btn"
        >
          <Plus className="h-4 w-4" />
          New campaign
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-md overflow-hidden mb-10">
        <Stat label="Sent" value={stats?.campaigns_sent ?? 0} />
        <Stat label="Open rate" value={stats ? `${stats.open_rate}%` : "—"} />
        <Stat label="Click rate" value={stats ? `${stats.click_rate}%` : "—"} />
        <Stat label="Unsubscribes" value={stats?.total_unsubscribes ?? 0} />
      </div>

      <p className="overline mb-4">All campaigns</p>
      {campaigns.length === 0 ? (
        <div className="border border-dashed border-border rounded-md p-12 text-center">
          <BarChart3 className="h-6 w-6 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Nothing here yet.</p>
        </div>
      ) : (
        <div className="border border-border rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground">Subject</th>
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground text-right">Sent</th>
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground text-right">Opens</th>
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground text-right">Clicks</th>
                <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground text-right">Unsubs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-accent/30 transition-colors" data-testid="campaign-row">
                  <td className="px-4 py-3">
                    <Link to={`/app/campaigns/${c.id}`} className="font-medium hover:underline">
                      {c.subject || "Untitled"}
                    </Link>
                  </td>
                  <td className="px-4 py-3 overline">{c.status}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{c.recipients}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{c.opens}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{c.clicks}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{c.unsubscribes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-background p-6">
      <p className="overline">{label}</p>
      <div className="mt-3 font-display text-2xl tracking-tight font-medium">{value}</div>
    </div>
  );
}
