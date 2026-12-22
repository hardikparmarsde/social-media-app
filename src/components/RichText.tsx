import { Fragment } from "react";
import { Link } from "react-router";

const TOKEN = /(#[\p{L}\p{N}_]{1,40}|@[a-z0-9_]{3,20}|https?:\/\/[^\s]+)/giu;

/** Post text with #tags, @people and links made clickable. Everything else stays plain text. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const linkClass = "font-medium text-brand-600 hover:underline dark:text-brand-400";
        if (part.startsWith("#"))
          return (
            <Link key={i} to={`/tag/${encodeURIComponent(part.slice(1).toLowerCase())}`} className={linkClass} onClick={(e) => e.stopPropagation()}>
              {part}
            </Link>
          );
        if (part.startsWith("@"))
          return (
            <Link key={i} to={`/u/${part.slice(1).toLowerCase()}`} className={linkClass} onClick={(e) => e.stopPropagation()}>
              {part}
            </Link>
          );
        return (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow" className={`${linkClass} break-all`} onClick={(e) => e.stopPropagation()}>
            {part.replace(/^https?:\/\//, "")}
          </a>
        );
      })}
    </>
  );
}
