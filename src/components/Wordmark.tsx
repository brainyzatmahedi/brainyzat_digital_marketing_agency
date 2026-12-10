import Image from "next/image";
import Link from "next/link";
import { brandName, shellCopy } from "@/content/site";

export function Wordmark({ logo }: { logo: string | null }) {
  return (
    <Link className="wordmark" href="/" aria-label={shellCopy.brandHome}>
      {logo && <Image src={logo} alt="" width={32} height={32} unoptimized />}
      {brandName}
    </Link>
  );
}
