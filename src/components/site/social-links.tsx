import { cn } from "@/lib/utils";

type Social = { instagram: string | null; telegram: string | null; whatsapp: string | null };

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" {...strokeProps} />
      <circle cx="12" cy="12" r="4" {...strokeProps} />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

function TelegramGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M20.5 4.5 3.8 11.1c-.8.3-.8 1.4 0 1.7l4.1 1.4 1.6 5c.2.7 1.1.9 1.6.3l2.3-2.5 4.2 3.1c.6.4 1.4.1 1.6-.6L21.9 5.9c.2-.9-.6-1.7-1.4-1.4Z" {...strokeProps} />
      <path d="m8 14.2 8.6-6.1" {...strokeProps} />
    </svg>
  );
}

function WhatsappGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M4.2 19.8 5.3 16A8.3 8.3 0 1 1 8.4 19l-4.2.8Z" {...strokeProps} />
      <path d="M9.2 8.6c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c.6 1.2 1.5 2 2.7 2.6l.6-.6c.2-.2.4-.2.7-.1l1.6.7c.3.1.4.3.4.6v.5c0 .4-.2.7-.6.9-.7.3-1.6.3-2.6-.1-2-.8-3.6-2.4-4.4-4.4-.4-1-.4-1.9-.3-2.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const LINKS = [
  { key: "instagram", label: "اینستاگرام", Glyph: InstagramGlyph },
  { key: "telegram", label: "تلگرام", Glyph: TelegramGlyph },
  { key: "whatsapp", label: "واتس‌اپ", Glyph: WhatsappGlyph },
] as const;

/** Social profile links; URLs are already http(s)-checked by the settings loader. */
export function SocialLinks({ social, className }: { social: Social; className?: string }) {
  const present = LINKS.filter((link) => social[link.key]);
  if (present.length === 0) {
    return null;
  }
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {present.map(({ key, label, Glyph }) => (
        <li key={key}>
          <a
            href={social[key] ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="focus-ring inline-grid size-10 place-items-center rounded-full border border-current/25 transition-[background-color,border-color] duration-300 hover:border-current hover:bg-current/10"
          >
            <Glyph />
          </a>
        </li>
      ))}
    </ul>
  );
}
