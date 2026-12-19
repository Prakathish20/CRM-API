import { Request, Response } from "express";
import { pool } from "../config/db";
import { HttpError } from "../middleware/errorHandler";
import { Contact } from "../types/contact";
import { contactSchema, idParamSchema, listQuerySchema } from "../validation/contactSchema";

// POST /api/contacts
export async function createContact(req: Request, res: Response): Promise<void> {
  const data = contactSchema.parse(req.body);

  const result = await pool.query<Contact>(
    `INSERT INTO contacts (first_name, last_name, email, phone, company, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [data.first_name, data.last_name, data.email, data.phone, data.company, data.notes]
  );

  res.status(201).json(result.rows[0]);
}

// GET /api/contacts?q=priya&limit=20&offset=0
export async function getContacts(req: Request, res: Response): Promise<void> {
  const { q, limit, offset } = listQuerySchema.parse(req.query);

  // Escape LIKE wildcards so "%" and "_" in the search text are treated as normal characters
  const pattern = q ? `%${q.replace(/[\\%_]/g, "\\$&")}%` : null;

  const result = await pool.query<Contact>(
    `SELECT * FROM contacts
     WHERE $1::text IS NULL
        OR first_name ILIKE $1
        OR last_name  ILIKE $1
        OR email      ILIKE $1
        OR company    ILIKE $1
     ORDER BY id
     LIMIT $2 OFFSET $3`,
    [pattern, limit, offset]
  );

  res.json(result.rows);
}

// GET /api/contacts/:id
export async function getContactById(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);

  const result = await pool.query<Contact>("SELECT * FROM contacts WHERE id = $1", [id]);
  if (result.rowCount === 0) throw new HttpError(404, "Contact not found");

  res.json(result.rows[0]);
}

// PUT /api/contacts/:id  (replaces all fields)
export async function updateContact(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const data = contactSchema.parse(req.body);

  const result = await pool.query<Contact>(
    `UPDATE contacts
     SET first_name = $1, last_name = $2, email = $3,
         phone = $4, company = $5, notes = $6, updated_at = NOW()
     WHERE id = $7
     RETURNING *`,
    [data.first_name, data.last_name, data.email, data.phone, data.company, data.notes, id]
  );
  if (result.rowCount === 0) throw new HttpError(404, "Contact not found");

  res.json(result.rows[0]);
}

// DELETE /api/contacts/:id
export async function deleteContact(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);

  const result = await pool.query("DELETE FROM contacts WHERE id = $1", [id]);
  if (result.rowCount === 0) throw new HttpError(404, "Contact not found");

  res.status(204).send();
}
