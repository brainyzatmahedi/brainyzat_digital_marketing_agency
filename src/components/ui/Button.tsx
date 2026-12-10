import type { ComponentProps } from "react";

type Props = { variant?: "primary" | "ghost" } & (
  | ({ href: string } & ComponentProps<"a">)
  | ({ href?: never } & ComponentProps<"button">)
);

export function Button({
  variant = "primary",
  className = "",
  ...props
}: Props) {
  const classes = `button button--${variant} ${className}`;
  if (props.href !== undefined) return <a {...props} className={classes} />;
  return <button type="button" {...props} className={classes} />;
}
