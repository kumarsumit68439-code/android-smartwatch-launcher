export type Brand = "samsung" | "boat" | "fireboltt";
export type WatchShape = "round" | "square";
export type Screen =
  | "face" | "apps" | "notifications" | "health" | "weather" | "music"
  | "settings" | "quick" | "playstore" | "chrome" | "youtube" | "whatsapp"
  | "dialer" | "sim" | "siri" | "gemini";

export interface BrandConfig {
  id: Brand; name: string; fullName: string; color: string; accent: string; bezel: string; description: string;
}

export interface SimInfo {
  id: string; carrier: string; type: string; number: string; color: string;
}

export const BRANDS: Record<Brand, BrandConfig> = {
  samsung: { id: "samsung", name: "Samsung", fullName: "Galaxy Watch Style", color: "#00b5e2", accent: "#1428a0", bezel: "#1a1a2e", description: "Premium Wear OS experience with advanced health tracking" },
  boat: { id: "boat", name: "boAt", fullName: "boAt Smartwatch", color: "#e10600", accent: "#ff4d4d", bezel: "#1a0a0a", description: "Bold design with powerful battery & fitness features" },
  fireboltt: { id: "fireboltt", name: "Fire-Boltt", fullName: "Fire-Boltt Smartwatch", color: "#ff6b00", accent: "#ffb347", bezel: "#1a1208", description: "Feature-packed Android smartwatch with AMOLED display" },
};

export const APPS = [
  { id: "siri", name: "Siri", icon: "🎙️", color: "#a8b5c4" },
  { id: "gemini", name: "Gemini", icon: "✨", color: "#4285f4" },
  { id: "playstore", name: "Play Store", icon: "▶️", color: "#00c853" },
  { id: "chrome", name: "Chrome", icon: "🌐", color: "#4285f4" },
  { id: "youtube", name: "YouTube", icon: "▶️", color: "#ff0000" },
  { id: "whatsapp", name: "WhatsApp", icon: "💬", color: "#25d366" },
  { id: "dialer", name: "Phone", icon: "📞", color: "#43e97b" },
  { id: "health", name: "Health", icon: "❤️", color: "#ff3b5c" },
  { id: "weather", name: "Weather", icon: "🌤️", color: "#4facfe" },
  { id: "music", name: "Music", icon: "🎵", color: "#a18cd1" },
  { id: "notifications", name: "Alerts", icon: "🔔", color: "#f6d365" },
  { id: "settings", name: "Settings", icon: "⚙️", color: "#89f7fe" },
];

export const SIM_OPTIONS: Omit<SimInfo, "id" | "number">[] = [
  { carrier: "Jio", type: "4G/5G Nano", color: "#0a2885" },
  { carrier: "Airtel", type: "4G/5G Nano", color: "#ed1c24" },
  { carrier: "Vi (Vodafone Idea)", type: "4G Nano", color: "#ee2737" },
  { carrier: "BSNL", type: "4G Nano", color: "#00a651" },
  { carrier: "MTNL", type: "4G Nano", color: "#003399" },
  { carrier: "eSIM - Jio", type: "eSIM", color: "#0a2885" },
  { carrier: "eSIM - Airtel", type: "eSIM", color: "#ed1c24" },
  { carrier: "eSIM - Vi", type: "eSIM", color: "#ee2737" },
];

export const CONTACTS = [
  { name: "Rahul Sharma", number: "+91 98765 43210", avatar: "RS" },
  { name: "Priya Patel", number: "+91 87654 32109", avatar: "PP" },
  { name: "Amit Kumar", number: "+91 76543 21098", avatar: "AK" },
  { name: "Sneha Gupta", number: "+91 65432 10987", avatar: "SG" },
  { name: "Mom", number: "+91 99887 76655", avatar: "MO" },
  { name: "Dad", number: "+91 88776 65544", avatar: "DA" },
  { name: "Office", number: "+91 11 2345 6789", avatar: "OF" },
];

export const PLAYSTORE_APPS = [
  { name: "WhatsApp", icon: "💬", category: "Communication", rating: "4.3" },
  { name: "Instagram", icon: "📸", category: "Social", rating: "4.2" },
  { name: "YouTube", icon: "▶️", category: "Entertainment", rating: "4.4" },
  { name: "Chrome", icon: "🌐", category: "Tools", rating: "4.5" },
  { name: "Gmail", icon: "📧", category: "Communication", rating: "4.4" },
  { name: "Maps", icon: "🗺️", category: "Navigation", rating: "4.3" },
  { name: "Spotify", icon: "🎧", category: "Music", rating: "4.5" },
  { name: "Netflix", icon: "🎬", category: "Entertainment", rating: "4.4" },
  { name: "Amazon", icon: "📦", category: "Shopping", rating: "4.3" },
  { name: "Paytm", icon: "💳", category: "Finance", rating: "4.2" },
  { name: "PhonePe", icon: "📱", category: "Finance", rating: "4.4" },
  { name: "Truecaller", icon: "📞", category: "Communication", rating: "4.1" },
  { name: "Swiggy", icon: "🍔", category: "Food", rating: "4.3" },
  { name: "Zomato", icon: "🍕", category: "Food", rating: "4.2" },
  { name: "Uber", icon: "🚗", category: "Travel", rating: "4.3" },
  { name: "Ola", icon: "🚕", category: "Travel", rating: "4.1" },
  { name: "Hotstar", icon: "📺", category: "Entertainment", rating: "4.3" },
  { name: "Facebook", icon: "👤", category: "Social", rating: "3.9" },
  { name: "Twitter/X", icon: "🐦", category: "Social", rating: "4.0" },
  { name: "Telegram", icon: "✈️", category: "Communication", rating: "4.4" },
  { name: "Snapchat", icon: "👻", category: "Social", rating: "4.1" },
  { name: "LinkedIn", icon: "💼", category: "Business", rating: "4.3" },
  { name: "Flipkart", icon: "🛒", category: "Shopping", rating: "4.2" },
  { name: "MX Player", icon: "🎥", category: "Entertainment", rating: "4.3" },
];
