import { Contact } from "./types";

export function initials(c: Pick<Contact, "first_name" | "last_name">): string {
  return `${c.first_name[0] ?? ""}${c.last_name[0] ?? ""}`.toUpperCase();
}

// A fixed set of hues, so each contact keeps the same avatar colour
const HUES = [172, 200, 224, 262, 28, 340];
export function avatarHue(id: number): number {
  return HUES[id % HUES.length];
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}