import { useEffect, useRef, useState } from "react";
import { Upload, Plus, Trash2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError } from "../lib/api";
import { TID } from "../constants/testIds";

export default function Subscribers() {
  const [subs, setSubs] = useState([]);
  const [filterTag, setFilterTag] = useState("");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newTags, setNewTags] = useState("");
  const fileRef = useRef(null);

  const load = async () => {
    const params = filterTag ? `?tag=${encodeURIComponent(filterTag)}` : "";
    const { data } = await api.get(`/subscribers${params}`);
    setSubs(data);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filterTag]);

  const allTags = Array.from(new Set(subs.flatMap((s) => s.tags || [])));

  const addSubscriber = async (e) => {
    e.preventDefault();
    try {
      const tags = newTags.split(",").map((t) => t.trim()).filter(Boolean);
      await api.post("/subscribers", { email: newEmail, name: newName, tags });
      toast.success("Subscriber added");
      setNewEmail(""); setNewName(""); setNewTags(""); setShowAdd(false);
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const deleteSub = async (id) => {
    if (!window.confirm("Remove this subscriber?")) return;
    await api.delete(`/subscribers/${id}`);
    setSubs(subs.filter((s) => s.id !== id));
  };

  const importCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/subscribers/import", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(`Added ${data.added}, skipped ${data.skipped}`);
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      e.target.value = "";
    }
  };

  const filtered = subs.filter((s) =>
    !search || s.email.toLowerCase().includes(search.toLowerCase()) || (s.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-10 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="overline mb-2">Audience</p>
          <h1 className="font-display text-3xl tracking-tighter font-medium">
            <span className="font-serif-editorial font-normal">Your</span> subscribers
          </h1>
          <p className="text-sm text-muted-foreground mt-2">{subs.length} total</p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={importCsv}
            data-testid={TID.importCsvFile}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            data-testid={TID.importCsvBtn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm hover:bg-accent transition-colors"
          >
            <Upload className="h-4 w-4" />
            Import CSV
          </button>
          <button
            onClick={() => setShowAdd(true)}
            data-testid={TID.addSubscriberBtn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email or name"
            className="w-full pl-9 pr-3 py-2 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            data-testid="search-subscribers"
          />
        </div>
        <select
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
          data-testid={TID.filterTagSelect}
          className="px-3 py-2 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All tags</option>
          {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Add inline form */}
      {showAdd && (
        <form onSubmit={addSubscriber} className="border border-border rounded-md p-4 mb-6 bg-accent/30">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              placeholder="email@example.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              data-testid={TID.subEmailInput}
              className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              placeholder="Name (optional)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              data-testid={TID.subNameInput}
              className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              placeholder="tags, comma, separated"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              data-testid={TID.subTagsInput}
              className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              data-testid={TID.subSaveBtn}
              className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-3 py-2 rounded-md border border-border text-sm hover:bg-accent transition-colors"
              aria-label="Cancel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="border border-border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left">
              <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground">Email</th>
              <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground hidden md:table-cell">Name</th>
              <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground hidden md:table-cell">Tags</th>
              <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-muted-foreground">Tier</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground text-sm">No subscribers yet.</td></tr>
            ) : filtered.map((s) => (
              <tr key={s.id} data-testid={TID.subscriberRow} className="hover:bg-accent/30 transition-colors">
                <td className="px-4 py-3 font-medium">{s.email}</td>
                <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{s.name || "—"}</td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {(s.tags || []).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded text-xs bg-accent text-accent-foreground border border-border">{t}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs ${s.tier === "paid" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {s.tier}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => deleteSub(s.id)}
                    data-testid={TID.subDeleteBtn}
                    className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
