import Image from "next/image";
import { getPlatformMeta } from "@/lib/platforms";

export default function PlatformBadge({ platform }: { platform: string }) {
  const meta = getPlatformMeta(platform);

  return (
    <span className="inline-flex items-center gap-2">
      {meta.logo && (
        <span className="relative w-6 h-6 rounded-md overflow-hidden border border-gray-100 shrink-0">
          <Image src={meta.logo} alt={meta.label} fill sizes="24px" className="object-cover" />
        </span>
      )}
      <span className="text-sm font-semibold text-gray-900">{meta.label}</span>
    </span>
  );
}