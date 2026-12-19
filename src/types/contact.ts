// Shape of a row in the contacts table
export interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

// Data the client sends when creating/updating a contact
export type ContactInput = Pick<
  Contact,
  "first_name" | "last_name" | "email" | "phone" | "company" | "notes"
>;
