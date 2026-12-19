import { MouseEvent, useEffect, useRef } from "react";
import Avatar from "./Avatar";
import { Contact } from "./types";
import { formatDate } from "./utils";

interface Props {
  contact: Contact;
  onClose: () => void;
  onEdit: () => void;
}

// Side panel with everything saved about one contact (including notes)
export default function ContactDetails({ contact, onClose, onEdit }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Clicking the dark area outside the panel closes it
  function handleClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) dialogRef.current?.close();
  }

  return (
    <dialog ref={dialogRef} className="drawer" onClose={onClose} onClick={handleClick}>
      <div className="drawer-body">
        <div className="drawer-head">
          <Avatar contact={contact} large />
          <div>
            <h2>
              {contact.first_name} {contact.last_name}
            </h2>
            <p className="muted">{contact.company ?? "No company"}</p>
          </div>
        </div>

        <dl className="facts">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{contact.phone ? <a href={`tel:${contact.phone}`}>{contact.phone}</a> : <span className="muted">Not added</span>}</dd>
          </div>
          <div>
            <dt>Notes</dt>
            <dd className="notes">{contact.notes ?? <span className="muted">No notes yet</span>}</dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>{formatDate(contact.created_at)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDate(contact.updated_at)}</dd>
          </div>
        </dl>

        <div className="actions">
          <button className="btn" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
          <button className="btn primary" onClick={onEdit}>
            Edit contact
          </button>
        </div>
      </div>
    </dialog>
  );
}