"use client";

import type { ReactNode } from "react";

interface Props {
  title: string;
  onBack: () => void;
  titleColor?: string;
  icon?: string;
  right?: ReactNode;
}

// Shared app header: back button + centred title.
// Side/top padding keeps everything visible on the round watch shape too.
export default function ScreenHeader({ title, onBack, titleColor = "#fff", icon, right }: Props) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4, padding: "14px 36px 6px", flexShrink: 0 }}>
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        style={{ width: 28, height: 28, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.12)", color: "#fff", fontSize: 14, lineHeight: 1, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 0 }}
      >
        ←
      </button>
      <span style={{ flex: 1, minWidth: 0, textAlign: "center", fontSize: 12, fontWeight: 700, color: titleColor, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {icon ? `${icon} ` : ""}{title}
      </span>
      <div style={{ width: 28, height: 28, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{right}</div>
    </div>
  );
}
