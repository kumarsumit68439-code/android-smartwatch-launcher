export type Brand = "samsung" | "boat" | "fireboltt";
export type WatchShape = "round" | "square";
export type Screen =
  | "face"
  | "apps"
  | "notifications"
  | "health"
  | "weather"
  | "music"
  | "settings"
  | "quick";

export interface BrandConfig {
  id: Brand;
  name: string;
  fullName: string;
  color: string;
  accent: string;
  bezel: string;
  description: string;
}

export const BRANDS: Record<Brand, BrandConfig> = {
  samsung: {
    id: "samsung",
    name: "Samsung",
    fullName: "Galaxy Watch Style",
    color: "#00b5e2",
    accent: "#1428a0",
    bezel: "#1a1a2e",
    description: "Premium Wear OS experience with advanced health tracking",
  },
  boat: {
    id: "boat",
    name: "boAt",
    fullName: "boAt Smartwatch",
    color: "#e10600",
    accent: "#ff4d4d",
    bezel: "#1a0a0a",
    description: "Bold design with powerful battery & fitness features",
  },
  fireboltt: {
    id: "fireboltt",
    name: "Fire-Boltt",
    fullName: "Fire-Boltt Smartwatch",
    color: "#ff6b00",
    accent: "#ffb347",
    bezel: "#1a1208",
    description: "Feature-packed Android smartwatch with AMOLED display",
  },
};

export const APPS = [
  { id: "health", name: "Health", icon: "❤️", color: "#ff3b5c" },
  { id: "weather", name: "Weather", icon: "🌤️", color: "#4facfe" },
  { id: "music", name: "Music", icon: "🎵", color: "#a18cd1" },
  { id: "notifications", name: "Alerts", icon: "🔔", color: "#f6d365" },
  { id: "settings", name: "Settings", icon: "⚙️", color: "#89f7fe" },
  { id: "calls", name: "Phone", icon: "📞", color: "#43e97b" },
  { id: "messages", name: "Messages", icon: "💬", color: "#fa709a" },
  { id: "timer", name: "Timer", icon: "⏱️", color: "#fee140" },
  { id: "alarm", name: "Alarm", icon: "⏰", color: "#30cfd0" },
  { id: "calculator", name: "Calc", icon: "🔢", color: "#a8edea" },
  { id: "compass", name: "Compass", icon: "🧭", color: "#d299c2" },
  { id: "stopwatch", name: "Stopwatch", icon: "⏲️", color: "#fbc2eb" },
];
