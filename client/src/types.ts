// Contact as returned by the API
export interface Contact {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Values held in the form (all strings, empty = not provided)
export interface ContactFormValues {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
}
