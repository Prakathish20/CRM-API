import { Contact, ContactFormValues } from "./types";

const BASE = "/api/contacts";

// Show "First name is required" instead of the raw field name "first_name is required"
export const FIELD_LABELS: Record<string, string> = {
  first_name: "First name",
  last_name: "Last name",
  email: "Email",
  phone: "Phone",
  company: "Company",
  notes: "Notes",
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
    public fieldErrors: Record<string, string> = {}
  ) {
    super(message);
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, options);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Check that the API is running on port 3000.");
  }

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    // Turn the API's validation details into { fieldName: message }
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(body?.details)) {
      for (const d of body.details) {
        fieldErrors[d.field] = String(d.message).replace(
          /^[a-z_]+(?= is )/,
          (name) => FIELD_LABELS[name] ?? name
        );
      }
    }
    if (res.status === 409) fieldErrors.email = "A contact with this email already exists";
    throw new ApiError(body?.error ?? `Request failed (${res.status})`, res.status, fieldErrors);
  }

  return body as T;
}

// Empty optional fields are sent as null
const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

function toPayload(v: ContactFormValues) {
  return JSON.stringify({
    first_name: v.first_name,
    last_name: v.last_name,
    email: v.email,
    phone: emptyToNull(v.phone),
    company: emptyToNull(v.company),
    notes: emptyToNull(v.notes),
  });
}

const jsonHeaders = { "Content-Type": "application/json" };

export function listContacts(q: string, signal?: AbortSignal): Promise<Contact[]> {
  const params = new URLSearchParams({ limit: "100" });
  if (q) params.set("q", q);
  return request<Contact[]>(`${BASE}?${params}`, { signal });
}

export function createContact(values: ContactFormValues): Promise<Contact> {
  return request<Contact>(BASE, { method: "POST", headers: jsonHeaders, body: toPayload(values) });
}

export function updateContact(id: number, values: ContactFormValues): Promise<Contact> {
  return request<Contact>(`${BASE}/${id}`, {
    method: "PUT",
    headers: jsonHeaders,
    body: toPayload(values),
  });
}

export function deleteContact(id: number): Promise<void> {
  return request<void>(`${BASE}/${id}`, { method: "DELETE" });
}
