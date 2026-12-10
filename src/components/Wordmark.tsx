import Image from "next/image";
import Link from "next/link";
import { brandName, shellCopy } from "@/content/site";

export function Wordmark({
  logo,
  preload = false,
}: {
  logo: string | null;
  preload?: boolean;
}) {
  return (
    <Link className="wordmark" href="/" aria-label={shellCopy.brandHome}>
      {logo && (
        <Image
          src={logo}
          alt=""
          width={32}
          height={32}
          sizes="32px"
          preload={preload}
          unoptimized={logo.endsWith(".svg")}
        />
      )}
      {brandName}
    </Link>
  );
}
