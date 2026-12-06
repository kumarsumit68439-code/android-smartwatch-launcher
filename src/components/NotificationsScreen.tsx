"use client";
import { useState } from "react";
import { BrandConfig } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

interface Props { brand: BrandConfig; onBack: () => void; }

const NOTIFS = [
  { app: "WhatsApp", icon: "💬", title: "Rahul", body: "Meeting at 5 PM?", time: "2m" },
  { app: "Gmail", icon: "📧", title: "Amazon", body: "Your order has been shipped", time: "15m" },
  { app: "Instagram", icon: "📸", title: "priya_21", body: "Liked your photo", time: "1h" },
];

export default function NotificationsScreen({ onBack }: Props) {
  const [items, setItems] = useState(NOTIFS);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black text-white">
      <ScreenHeader title="Alerts" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-5 min-h-0">
        {items.length > 0 && (
          <div className="flex justify-center">
            <button onClick={() => setItems([])} className="text-[10px] px-3 py-0.5 rounded-full bg-white/10 text-white/70">Clear all</button>
          </div>
        )}
        {items.length === 0 && <div className="text-[11px] text-white/40 text-center py-8">No notifications</div>}
        {items.map((n, i) => (
          <div key={i} className="glass rounded-2xl px-3 py-2.5">
            <div className="flex items-start gap-2.5">
              <div className="text-xl mt-0.5 shrink-0">{n.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center gap-1">
                  <span className="text-[12px] font-medium text-white/90 truncate">{n.title}</span>
                  <span className="text-[10px] text-white/50 shrink-0">{n.time}</span>
                </div>
                <p className="text-[11px] text-white/70 mt-0.5 line-clamp-2">{n.body}</p>
                <span className="text-[10px] text-white/40 mt-1 block">{n.app}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
