import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Send, Save, ArrowLeft, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError } from "../lib/api";
import { TID } from "../constants/testIds";

const TEMPLATES = [
  {
    name: "Weekly digest",
    subject: "This week in [topic]",
    content: "Hey everyone,\n\nHere are the three things worth your attention this week:\n\n1. \n2. \n3. \n\nUntil next week,\n[Your name]",
  },
  {
    name: "Personal essay",
    subject: "On [topic]",
    content: "I've been thinking about [topic] lately.\n\n[Open with a hook.]\n\n[Develop the idea over a few paragraphs.]\n\n[Close with a question or call to action.]",
  },
  {
    name: "Product announcement",
    subject: "Introducing [product]",
    content: "Today I'm shipping [product].\n\nHere's why it matters:\n• \n• \n• \n\n[Link / CTA]\n\nThanks for reading,",
  },
];

export default function CampaignEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();

  const [campaign, setCampaign] = useState(null);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [segment, setSegment] = useState("");
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  useEffect(() => {
    (async () => {
      const subs = await api.get("/subscribers");
      const allTags = Array.from(new Set(subs.data.flatMap((s) => s.tags || [])));
      setTags(allTags);

      if (!isNew) {
        try {
          const { data } = await api.get(`/campaigns/${id}`);
          setCampaign(data);
          setSubject(data.subject);
          setContent(data.content);
          setSegment(data.segment_tag || "");
        } catch {
          toast.error("Campaign not found");
          nav("/app/campaigns");
        }
      }
    })();
  }, [id, isNew, nav]);

  const isDraft = !campaign || campaign.status === "draft";

  const saveDraft = async () => {
    setSaving(true);
    try {
      if (isNew) {
        const { data } = await api.post("/campaigns", {
          subject,
          content,
          segment_tag: segment || null,
        });
        toast.success("Draft saved");
        nav(`/app/campaigns/${data.id}`, { replace: true });
      } else {
        const { data } = await api.patch(`/campaigns/${id}`, {
          subject,
          content,
          segment_tag: segment || null,
        });
        setCampaign(data);
        toast.success("Saved");
      }
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const send = async () => {
    if (!campaign) {
      toast.error("Save the draft first");
      return;
    }
    if (!window.confirm(`Send "${subject}" now? This cannot be undone.`)) return;
    try {
      const { data } = await api.post(`/campaigns/${id}/send`);
      toast.success(`Sent to ${data.recipients} subscribers (MOCKED)`);
      const fresh = await api.get(`/campaigns/${id}`);
      setCampaign(fresh.data);
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this campaign?")) return;
    await api.delete(`/campaigns/${id}`);
    nav("/app/campaigns");
  };

  const applyTemplate = (t) => {
    setSubject(t.subject);
    setContent(t.content);
    setShowTemplates(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center justify-between gap-3">
          <Link to="/app/campaigns" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Campaigns
          </Link>
          <div className="flex items-center gap-2">
            <span className="overline mr-2">
              {campaign?.status === "sent" ? "Sent" : "Draft"}
            </span>
            {isDraft && (
              <>
                <button
                  onClick={() => setShowTemplates((v) => !v)}
                  data-testid={TID.campaignTemplateBtn}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-accent transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Templates
                </button>
                <button
                  onClick={saveDraft}
                  disabled={saving}
                  data-testid={TID.campaignSaveDraft}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-accent transition-colors disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  Save draft
                </button>
                <button
                  onClick={send}
                  disabled={!subject || !content || isNew}
                  data-testid={TID.campaignSendBtn}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </>
            )}
            {!isDraft && (
              <button
                onClick={remove}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Templates dropdown */}
      {showTemplates && (
        <div className="max-w-4xl mx-auto px-6 mt-4">
          <div className="border border-border rounded-md divide-y divide-border bg-background">
            {TEMPLATES.map((t) => (
              <button
                key={t.name}
                onClick={() => applyTemplate(t)}
                className="w-full text-left px-4 py-3 hover:bg-accent transition-colors"
              >
                <p className="font-medium text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.subject}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Segment */}
        {isDraft && (
          <div className="mb-8 flex items-center gap-3">
            <span className="overline">Send to</span>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              data-testid={TID.campaignSegment}
              className="px-3 py-1.5 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All subscribers</option>
              {tags.map((t) => <option key={t} value={t}>Tag: {t}</option>)}
            </select>
          </div>
        )}

        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject line"
          disabled={!isDraft}
          data-testid={TID.campaignSubject}
          className="w-full bg-transparent border-0 font-display text-3xl sm:text-4xl tracking-tight font-medium focus:outline-none placeholder:text-muted-foreground/50 disabled:opacity-80"
        />

        <div className="border-t border-border my-8" />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your newsletter…"
          disabled={!isDraft}
          data-testid={TID.campaignContent}
          rows={20}
          className="w-full bg-transparent border-0 text-base leading-relaxed focus:outline-none placeholder:text-muted-foreground/60 resize-none font-body disabled:opacity-80"
          style={{ fontFamily: "'Manrope', sans-serif" }}
        />

        {/* Sent metrics */}
        {campaign?.status === "sent" && (
          <div className="mt-12 border-t border-border pt-8">
            <p className="overline mb-4">Performance</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-md overflow-hidden">
              <Metric label="Recipients" value={campaign.recipients} />
              <Metric label="Opens" value={campaign.opens} />
              <Metric label="Clicks" value={campaign.clicks} />
              <Metric label="Unsubs" value={campaign.unsubscribes} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="bg-background p-5">
      <p className="overline">{label}</p>
      <p className="mt-2 font-display text-xl tracking-tight font-medium">{value}</p>
    </div>
  );
}
