import Image from "next/image";
import Link from "next/link";
import { brandName } from "@/content/site";

export function Wordmark({ logo }: { logo: string | null }) {
  return (
    <Link className="wordmark" href="/" aria-label={`${brandName} home`}>
      {logo ? (
        <Image src={logo} alt={brandName} width={144} height={48} unoptimized />
      ) : (
        brandName
      )}
    </Link>
  );
}
