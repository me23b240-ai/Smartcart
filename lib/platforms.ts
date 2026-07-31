export interface PlatformMeta {
    label: string;
    color: string;
    logo: string;
  }
  
  export const PLATFORMS: Record<string, PlatformMeta> = {
    blinkit: { label: "Blinkit", color: "#F8CB46", logo: "/logos/blinkit.jpg" },
    zepto: { label: "Zepto", color: "#8B1FE0", logo: "/logos/zepto.png" },
    instamart: { label: "Instamart", color: "#FC8019", logo: "/logos/instamart.png" },
    amazon: { label: "Amazon", color: "#FF9900", logo: "/logos/amazon.png" },
  };
  
  export function getPlatformMeta(key: string): PlatformMeta {
    return PLATFORMS[key] ?? { label: key, color: "#475569", logo: "" };
  }