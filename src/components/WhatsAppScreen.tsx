"use client";

import { BrandConfig } from "@/lib/types";

interface Props {
  brand: BrandConfig;
  onBack: () => void;
}

const CHATS = [
  { name: "Rahul", last: "Meeting at 5 PM?", time: "2m", unread: 2, avatar: "R" },
  { name: "Family Group", last: "Mom: Dinner ready!", time: "15m", unread: 5, avatar: "F" },
  { name: "Priya", last: "Ok, see you tomorrow", time: "1h", unread: 0, avatar: "P" },
  { name: "Office Team", last: "Amit: Report sent", time: "3h", unread: 1, avatar: "O" },
  { name: "Sneha", last: "Happy Birthday!", time: "Yesterday", unread: 0, avatar: "S" },
];

export default function WhatsAppScreen({ brand, onBack }: Props) {
  return (
    <div className="w-full h-full flex flex-col p-2 overflow-hidden">
      <div className="flex items-center justify-between mb-2 px-1">
        <button onClick={onBack} className="text-white/70 text-sm">←</button>
        <div className="flex items-center gap-1">
          <span className="text-sm">💬</span>
          <span className="text-[11px] font-semibold text-green-400">WhatsApp</span>
        </div>
        <div className="w-6" />
      </div>
      <div className="flex-1 overflow-y-auto space-y-1 pb-2">
        {CHATS.map((c, i) => (
          <div key={i} className="glass rounded-xl px-2.5 py-2 flex items-center gap-2.5 active:scale-[0.98] transition">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: brand.color }}>
              {c.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-medium truncate">{c.name}</span>
                <span className="text-[9px] text-white/40 shrink-0 ml-1">{c.time}</span>
              </div>
              <div className="text-[10px] text-white/50 truncate">{c.last}</div>
            </div>
            {c.unread > 0 && (
              <span className="w-4 h-4 rounded-full bg-green-500 text-[8px] font-bold flex items-center justify-center text-black shrink-0">
                {c.unread}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
