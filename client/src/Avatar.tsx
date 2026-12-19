import { CSSProperties } from "react";
import { Contact } from "./types";
import { avatarHue, initials } from "./utils";

export default function Avatar({ contact, large = false }: { contact: Contact; large?: boolean }) {
  const style = { "--h": avatarHue(contact.id) } as CSSProperties;
  return (
    <span className={large ? "avatar lg" : "avatar"} style={style} aria-hidden="true">
      {initials(contact)}
    </span>
  );
}
