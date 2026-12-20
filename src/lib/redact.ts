const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{3,5}[\s.-]?\d{3,5}(?:[\s.-]?\d{2,4})?(?!\w)/g;

/** Simple redaction of emails and phone-like numbers (needs >= 9 digits). */
export function redactEmailsAndPhones(text: string): string {
  return text
    .replace(EMAIL_RE, "[email redacted]")
    .replace(PHONE_RE, (m) =>
      m.replace(/\D/g, "").length >= 9 ? "[phone redacted]" : m,
    );
}
