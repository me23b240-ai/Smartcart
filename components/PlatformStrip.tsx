import Image from "next/image";
import { PLATFORMS } from "@/lib/platforms";

export default function PlatformStrip() {
  return (
    <div className="flex items-center justify-center gap-8 py-6 border-t border-gray-100 mt-10">
      {Object.entries(PLATFORMS).map(([key, meta]) => (
        <div key={key} className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <span className="relative w-6 h-6 rounded-md overflow-hidden border border-gray-100 shrink-0">
            <Image src={meta.logo} alt={meta.label} fill sizes="24px" className="object-cover" />
          </span>
          <span className="text-sm text-gray-500 font-medium">{meta.label}</span>
        </div>
      ))}
    </div>
  );
}