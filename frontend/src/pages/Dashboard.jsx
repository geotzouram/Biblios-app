import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, MailOpen, MousePointerClick, DollarSign, ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { TID } from "../constants/testIds";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, c] = await Promise.all([
          api.get("/analytics/overview"),
          api.get("/campaigns"),
        ]);
        setStats(s.data);
        setCampaigns(c.data.slice(0, 5));
      } catch (e) { /* noop */ }
    })();
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-6xl">
      <div className="flex items-start justify-between gap-4 mb-10">
        <div>
          <p className="overline mb-3">Studio</p>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tighter font-medium">
            Welcome <span className="font-serif-editorial font-normal">back</span>.
          </h1>
          <p className="text-sm text-muted-foreground mt-2">Your newsletter at a glance.</p>
        </div>
        <Link
          to="/app/campaigns/new"
          data-testid={TID.newCampaignBtn}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" />
          New campaign
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-md overflow-hidden">
        <StatCard tid={TID.statSubscribers} icon={Users} label="Subscribers" value={stats?.total_subscribers ?? "—"} sub={`${stats?.paid_subscribers ?? 0} paid`} />
        <StatCard tid={TID.statOpenRate} icon={MailOpen} label="Open rate" value={stats ? `${stats.open_rate}%` : "—"} sub={`${stats?.campaigns_sent ?? 0} sent`} />
        <StatCard tid={TID.statClickRate} icon={MousePointerClick} label="Click rate" value={stats ? `${stats.click_rate}%` : "—"} sub={`${stats?.total_unsubscribes ?? 0} unsubs`} />
        <StatCard tid={TID.statRevenue} icon={DollarSign} label="Monthly revenue" value={stats ? `$${stats.monthly_revenue}` : "—"} sub="from paid tier" />
      </div>

      {/* Recent campaigns */}
      <section className="mt-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="overline mb-2">Recent</p>
            <h2 className="font-display text-xl tracking-tight font-medium">Campaigns</h2>
          </div>
          <Link to="/app/campaigns" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {campaigns.length === 0 ? (
          <div className="border border-dashed border-border rounded-md p-12 text-center">
            <p className="text-sm text-muted-foreground">No campaigns yet.</p>
            <Link to="/app/campaigns/new" className="text-sm text-foreground underline underline-offset-4 mt-2 inline-block">
              Write your first one →
            </Link>
          </div>
        ) : (
          <div className="border border-border rounded-md divide-y divide-border">
            {campaigns.map((c) => (
              <Link
                key={c.id}
                to={`/app/campaigns/${c.id}`}
                className="flex items-center justify-between p-4 hover:bg-accent transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{c.subject || "Untitled"}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {c.status === "sent"
                      ? `Sent · ${c.recipients} recipients · ${c.opens} opens`
                      : "Draft"}
                  </p>
                </div>
                <span className={`overline ${c.status === "sent" ? "text-foreground" : "text-muted-foreground"}`}>
                  {c.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, tid }) {
  return (
    <div className="bg-background p-6" data-testid={tid}>
      <div className="flex items-center justify-between">
        <p className="overline">{label}</p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-4 font-display text-3xl tracking-tight font-medium">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
    </div>
  );
}
