import { useEffect, useMemo, useState } from "react";
import { deleteContact, listContacts } from "./api";
import Avatar from "./Avatar";
import ContactDetails from "./ContactDetails";
import ContactForm from "./ContactForm";
import { Contact } from "./types";
import { formatDate } from "./utils";

const PAGE_LIMIT = 100; // must match the limit used in api.ts

type SortKey = "name" | "email" | "company" | "added";
interface Sort {
  key: SortKey;
  dir: "asc" | "desc";
}

const columns: { key: SortKey; label: string; className: string }[] = [
  { key: "name", label: "Name", className: "c-name" },
  { key: "email", label: "Email", className: "c-email" },
  { key: "company", label: "Company", className: "c-company" },
  { key: "added", label: "Added", className: "c-added" },
];

function sortValue(c: Contact, key: SortKey): string {
  if (key === "name") return `${c.first_name} ${c.last_name}`;
  if (key === "email") return c.email;
  if (key === "company") return c.company ?? "";
  return c.created_at;
}

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // search text after the typing pause
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort | null>(null);
  const [formTarget, setFormTarget] = useState<Contact | "new" | null>(null);
  const [detail, setDetail] = useState<Contact | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Wait 300ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load contacts on first render, when the search changes, or after a save/delete
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    listContacts(query, controller.signal)
      .then((data) => {
        setContacts(data);
        setError(null);
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, reloadKey]);

  // Hide the toast after a few seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const reload = () => setReloadKey((k) => k + 1);

  // Sorting happens in the browser; contacts with an empty value always go last
  const rows = useMemo(() => {
    if (!sort) return contacts;
    const direction = sort.dir === "asc" ? 1 : -1;
    return [...contacts].sort((a, b) => {
      const x = sortValue(a, sort.key);
      const y = sortValue(b, sort.key);
      if (!x && !y) return 0;
      if (!x) return 1;
      if (!y) return -1;
      return x.localeCompare(y, undefined, { sensitivity: "base" }) * direction;
    });
  }, [contacts, sort]);

  function toggleSort(key: SortKey) {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null; // third click goes back to the default order
    });
  }

  async function handleDelete(contact: Contact) {
    try {
      await deleteContact(contact.id);
      setConfirmId(null);
      setToast(`Deleted ${contact.first_name} ${contact.last_name}`);
      reload();
    } catch (err) {
      setConfirmId(null);
      setError(err instanceof Error ? err.message : "Could not delete the contact.");
    }
  }

  const count = contacts.length;
  let summary = "";
  if (!loading || count > 0) {
    if (query) summary = `${count} matching “${query}”`;
    else summary = `${count} ${count === 1 ? "contact" : "contacts"}`;
  }

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Contacts</h1>
          <p className="summary">{summary || "\u00a0"}</p>
        </div>
        <button className="btn primary" onClick={() => setFormTarget("new")}>
          Add contact
        </button>
      </header>

      <input
        type="search"
        className="search"
        placeholder="Search by name, email or company"
        aria-label="Search contacts"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <p className="banner error">{error}</p>}

      {!error && !loading && count === 0 && (
        <p className="empty">
          {query ? (
            <>No contacts match “{query}”. Try a different name, email or company.</>
          ) : (
            <>No contacts yet. Use “Add contact” to save your first one.</>
          )}
        </p>
      )}

      {rows.length > 0 && (
        <div className="table-wrap" aria-busy={loading}>
          <table>
            <thead>
              <tr>
                {columns.map((col) => {
                  const active = sort?.key === col.key;
                  return (
                    <th
                      key={col.key}
                      className={col.className}
                      aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      <button className="sort" onClick={() => toggleSort(col.key)}>
                        {col.label}
                        <span className={active ? "arrow on" : "arrow"} aria-hidden="true">
                          {active ? (sort!.dir === "asc" ? "↑" : "↓") : "↕"}
                        </span>
                      </button>
                    </th>
                  );
                })}
                <th className="c-phone">Phone</th>
                <th className="c-actions">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="c-name">
                    <div className="who">
                      <Avatar contact={c} />
                      <button
                        className="name-btn"
                        onClick={() => setDetail(c)}
                        title="View details"
                      >
                        {c.first_name} {c.last_name}
                      </button>
                    </div>
                  </td>
                  <td className="c-email">{c.email}</td>
                  <td className="c-company">{c.company ?? <span className="muted">–</span>}</td>
                  <td className="c-added muted">{formatDate(c.created_at)}</td>
                  <td className="c-phone">{c.phone ?? <span className="muted">–</span>}</td>
                  <td className="c-actions">
                    {confirmId === c.id ? (
                      <span className="confirm">
                        Delete {c.first_name}?
                        <button className="link danger" onClick={() => handleDelete(c)}>
                          Yes, delete
                        </button>
                        <button className="link" onClick={() => setConfirmId(null)}>
                          Keep
                        </button>
                      </span>
                    ) : (
                      <>
                        <button className="link" onClick={() => setFormTarget(c)}>
                          Edit
                        </button>
                        <button className="link danger" onClick={() => setConfirmId(c.id)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {count >= PAGE_LIMIT && (
        <p className="note">Showing the first {PAGE_LIMIT} contacts. Use search to find others.</p>
      )}

      {loading && count === 0 && <p className="empty">Loading contacts…</p>}

      {detail && (
        <ContactDetails
          contact={detail}
          onClose={() => setDetail(null)}
          onEdit={() => {
            setFormTarget(detail);
            setDetail(null);
          }}
        />
      )}

      {formTarget !== null && (
        <ContactForm
          contact={formTarget === "new" ? null : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={(saved, created) => {
            setFormTarget(null);
            setToast(
              created
                ? `Added ${saved.first_name} ${saved.last_name}`
                : `Saved changes to ${saved.first_name} ${saved.last_name}`
            );
            reload();
          }}
        />
      )}

      <div className="toast-area" role="status" aria-live="polite">
        {toast && <p className="toast">{toast}</p>}
      </div>
    </main>
  );
}