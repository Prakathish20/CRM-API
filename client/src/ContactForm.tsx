import { FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, FIELD_LABELS, createContact, updateContact } from "./api";
import { Contact, ContactFormValues } from "./types";

interface Props {
  contact: Contact | null; // null = adding a new contact
  onClose: () => void;
  onSaved: (saved: Contact, created: boolean) => void;
}

export default function ContactForm({ contact, onClose, onSaved }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<ContactFormValues>({
    first_name: contact?.first_name ?? "",
    last_name: contact?.last_name ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    company: contact?.company ?? "",
    notes: contact?.notes ?? "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Open the native modal dialog when the form mounts
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function setField(name: keyof ContactFormValues, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    // Quick check for empty required fields before calling the API
    const missing: Record<string, string> = {};
    for (const name of ["first_name", "last_name", "email"] as const) {
      if (!values[name].trim()) missing[name] = `${FIELD_LABELS[name]} is required`;
    }
    if (Object.keys(missing).length > 0) {
      setFieldErrors(missing);
      setFormError(null);
      return;
    }

    setSaving(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const saved = contact
        ? await updateContact(contact.id, values)
        : await createContact(values);
      onSaved(saved, !contact);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        if (Object.keys(err.fieldErrors).length === 0) setFormError(err.message);
      } else {
        setFormError("Something went wrong. Try again.");
      }
      setSaving(false);
    }
  }

  function field(name: keyof ContactFormValues, label: string, opts: { type?: string; required?: boolean } = {}) {
    const error = fieldErrors[name];
    return (
      <label className="field">
        <span>
          {label}
          {opts.required && <span className="req"> (required)</span>}
        </span>
        <input
          type={opts.type ?? "text"}
          value={values[name]}
          onChange={(e) => setField(name, e.target.value)}
          aria-invalid={error ? true : undefined}
          autoFocus={name === "first_name"}
        />
        {error && <span className="field-error">{error}</span>}
      </label>
    );
  }

  return (
    <dialog ref={dialogRef} className="dialog" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <h2>{contact ? "Edit contact" : "Add contact"}</h2>

        <div className="row">
          {field("first_name", "First name", { required: true })}
          {field("last_name", "Last name", { required: true })}
        </div>
        {field("email", "Email", { type: "email", required: true })}
        <div className="row">
          {field("phone", "Phone")}
          {field("company", "Company")}
        </div>

        <label className="field">
          <span>Notes</span>
          <textarea
            rows={3}
            value={values.notes}
            onChange={(e) => setField("notes", e.target.value)}
          />
          {fieldErrors.notes && <span className="field-error">{fieldErrors.notes}</span>}
        </label>

        {formError && <p className="banner error">{formError}</p>}

        <div className="actions">
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? "Saving…" : contact ? "Save changes" : "Add contact"}
          </button>
        </div>
      </form>
    </dialog>
  );
}