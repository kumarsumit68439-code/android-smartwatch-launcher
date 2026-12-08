export type Brand = "samsung" | "boat" | "fireboltt";
export type WatchShape = "round" | "square";
export type Screen =
  | "face" | "apps" | "notifications" | "health" | "weather" | "music"
  | "settings" | "quick" | "playstore" | "chrome" | "youtube" | "whatsapp"
  | "dialer" | "sim" | "siri" | "gemini" | "maps" | "instagram" | "facebook"
  | "google" | "youtubemusic";

export interface BrandConfig {
  id: Brand; name: string; fullName: string; color: string; accent: string;
  bezel: string; description: string; strap: string;
}

export interface SimInfo {
  id: string; carrier: string; type: string; number: string; color: string;
}

export const BRANDS: Record<Brand, BrandConfig> = {
  samsung: { id: "samsung", name: "Samsung", fullName: "Galaxy Watch Style", color: "#00b5e2", accent: "#1428a0", bezel: "#c0c4c8", strap: "#1a1a1a", description: "Premium Wear OS" },
  boat: { id: "boat", name: "boAt", fullName: "boAt Smartwatch", color: "#e10600", accent: "#ff4d4d", bezel: "#2a2a2a", strap: "#e85d04", description: "Bold design" },
  fireboltt: { id: "fireboltt", name: "Fire-Boltt", fullName: "Fire-Boltt Smartwatch", color: "#ff6b00", accent: "#ffb347", bezel: "#c8c8c8", strap: "#e85d04", description: "AMOLED Android watch" },
};

export const APPS = [
  { id: "playstore", name: "Play Store", icon: "▶️", color: "#00c853", label: "Play" },
  { id: "chrome", name: "Chrome", icon: "🌐", color: "#4285f4", label: "Chrome" },
  { id: "youtube", name: "YouTube", icon: "▶️", color: "#ff0000", label: "YouTube" },
  { id: "youtubemusic", name: "YT Music", icon: "🎵", color: "#ff0000", label: "YT Music" },
  { id: "whatsapp", name: "WhatsApp", icon: "💬", color: "#25d366", label: "WhatsApp" },
  { id: "instagram", name: "Instagram", icon: "📸", color: "#e1306c", label: "Instagram" },
  { id: "facebook", name: "Facebook", icon: "f", color: "#1877f2", label: "Facebook" },
  { id: "netflix", name: "Netflix", icon: "N", color: "#e50914", label: "Netflix" },
  { id: "zomato", name: "Zomato", icon: "🍽️", color: "#cb202d", label: "Zomato" },
  { id: "uber", name: "Uber", icon: "U", color: "#000000", label: "Uber" },
  { id: "blinkit", name: "Blinkit", icon: "⚡", color: "#f8e71c", label: "Blinkit" },
  { id: "google", name: "Google", icon: "G", color: "#4285f4", label: "Google" },
  { id: "spotify", name: "Spotify", icon: "♪", color: "#1db954", label: "Spotify" },
  { id: "maps", name: "Maps", icon: "📍", color: "#34a853", label: "Maps" },
  { id: "paytm", name: "Paytm", icon: "₹", color: "#00baf2", label: "Paytm" },
  { id: "myntra", name: "Myntra", icon: "M", color: "#ff3f6c", label: "Myntra" },
  { id: "flipkart", name: "Flipkart", icon: "Fk", color: "#2874f0", label: "Flipkart" },
  { id: "ola", name: "Ola", icon: "O", color: "#000000", label: "Ola" },
  { id: "gemini", name: "Gemini", icon: "✨", color: "#4285f4", label: "Assistant" },
  { id: "siri", name: "Siri", icon: "🎙️", color: "#a8b5c4", label: "Siri" },
  { id: "dialer", name: "Phone", icon: "📞", color: "#43e97b", label: "Phone" },
  { id: "health", name: "Health", icon: "❤️", color: "#ff3b5c", label: "Health" },
  { id: "weather", name: "Weather", icon: "🌤️", color: "#4facfe", label: "Weather" },
  { id: "music", name: "Music", icon: "🎵", color: "#a18cd1", label: "Music" },
  { id: "settings", name: "Settings", icon: "⚙️", color: "#89f7fe", label: "Settings" },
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
  { name: "Zomato", icon: "🍕", category: "Food", rating: "4.2" },
  { name: "Uber", icon: "🚗", category: "Travel", rating: "4.3" },
  { name: "Blinkit", icon: "⚡", category: "Shopping", rating: "4.3" },
  { name: "Paytm", icon: "💳", category: "Finance", rating: "4.2" },
  { name: "Netflix", icon: "🎬", category: "Entertainment", rating: "4.4" },
  { name: "Myntra", icon: "👗", category: "Shopping", rating: "4.2" },
  { name: "Flipkart", icon: "🛒", category: "Shopping", rating: "4.2" },
  { name: "Ola", icon: "🚕", category: "Travel", rating: "4.1" },
  { name: "Spotify", icon: "🎧", category: "Music", rating: "4.5" },
  { name: "Maps", icon: "🗺️", category: "Navigation", rating: "4.3" },
];
