import { Fragment, type CSSProperties } from "react";

export function RevealHeading({
  as: Heading,
  text,
  emphasis,
  ...props
}: {
  as: "h1" | "h2" | "h3";
  text: string;
  emphasis?: string;
  id?: string;
  className?: string;
}) {
  const words = text.trim().split(/\s+/);

  function split(parts: string[], offset: number) {
    return parts.map((word, index) => (
      <Fragment key={index}>
        {index > 0 && " "}
        <span className="reveal-mask" aria-hidden="true">
          <span
            className="reveal-word"
            style={{ "--reveal-delay": `${Math.min(index + offset, 4) * 80}ms` } as CSSProperties}
          >
            {word}
          </span>
        </span>
      </Fragment>
    ));
  }

  return (
    <Heading
      {...props}
      data-reveal="heading"
      aria-label={emphasis ? `${text} ${emphasis}` : text}
    >
      {split(words, 0)}
      {emphasis && " "}
      {emphasis && (
        <span className="hero-emphasis" aria-hidden="true">
          {split(emphasis.trim().split(/\s+/), words.length)}
        </span>
      )}
    </Heading>
  );
}
