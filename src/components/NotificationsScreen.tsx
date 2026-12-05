"use client";
import { BrandConfig } from "@/lib/types";

interface Props { brand: BrandConfig; onBack: () => void; }

const NOTIFS = [
  { app: "WhatsApp", icon: "💬", title: "Rahul", body: "Meeting at 5 PM?", time: "2m" },
  { app: "Gmail", icon: "📧", title: "Amazon", body: "Your order has been shipped", time: "15m" },
  { app: "Instagram", icon: "📸", title: "priya_21", body: "Liked your photo", time: "1h" },
];

export default function NotificationsScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-3 overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <button onClick={onBack} className="text-white/70 text-sm">← Back</button>
        <span className="text-xs text-white/50 uppercase tracking-wider">Alerts</span>
        <button className="text-[10px] text-white/40">Clear</button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 pb-2">
        {NOTIFS.map((n, i) => (
          <div key={i} className="glass rounded-2xl p-3">
            <div className="flex items-start gap-2.5">
              <div className="text-xl mt-0.5">{n.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-white/90">{n.title}</span>
                  <span className="text-[10px] text-white/40">{n.time}</span>
                </div>
                <p className="text-[11px] text-white/60 mt-0.5 truncate">{n.body}</p>
                <span className="text-[9px] text-white/30 mt-1 block">{n.app}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
