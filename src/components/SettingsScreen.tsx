"use client";

import { BrandConfig, WatchShape } from "@/lib/types";
import ScreenHeader from "./ScreenHeader";

export type HardwareSpecs = {
  ramGb: number;
  storage: string;
  network: string;
};

interface Props {
  brand: BrandConfig;
  shape: WatchShape;
  onShapeChange: (s: WatchShape) => void;
  onBack: () => void;
  hardware: HardwareSpecs;
  onHardwareChange: (h: HardwareSpecs) => void;
}

const RAM_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);
const STORAGE_OPTIONS = ["32 GB", "64 GB", "128 GB", "256 GB", "512 GB", "1 TB"];
const NETWORK_OPTIONS = ["LTE", "5G", "Wi‑Fi only", "Offline"];

const labelStyle = { fontSize: 10, fontWeight: 600, letterSpacing: 0.4, color: "rgba(255,255,255,0.55)", margin: "8px 0 5px" } as const;

export default function SettingsScreen({
  brand, shape, onShapeChange, onBack, hardware, onHardwareChange,
}: Props) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#000", color: "#fff", overflow: "hidden" }}>
      <ScreenHeader title="Settings" onBack={onBack} titleColor={brand.color} />

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 20px", minHeight: 0, WebkitOverflowScrolling: "touch" }}>
        <div style={labelStyle}>WATCH SHAPE</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {(["round", "square"] as const).map((s) => (
            <button key={s} type="button" onClick={() => onShapeChange(s)} style={{
              flex: 1, padding: "8px 0", borderRadius: 10, border: "none", fontSize: 11, fontWeight: 600, cursor: "pointer",
              background: shape === s ? brand.color : "rgba(255,255,255,0.1)", color: shape === s ? "#000" : "#ddd",
            }}>{s === "round" ? "Round" : "Square"}</button>
          ))}
        </div>

        <div style={labelStyle}>RAM — {hardware.ramGb} GB</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginBottom: 10 }}>
          {RAM_OPTIONS.map((gb) => (
            <button key={gb} type="button" onClick={() => onHardwareChange({ ...hardware, ramGb: gb })} style={{
              padding: "7px 0", borderRadius: 8, border: "none", fontSize: 10, fontWeight: 600, cursor: "pointer",
              background: hardware.ramGb === gb ? brand.color : "rgba(255,255,255,0.1)", color: hardware.ramGb === gb ? "#000" : "#ccc",
            }}>{gb}G</button>
          ))}
        </div>

        <div style={labelStyle}>STORAGE — {hardware.storage}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginBottom: 10 }}>
          {STORAGE_OPTIONS.map((st) => (
            <button key={st} type="button" onClick={() => onHardwareChange({ ...hardware, storage: st })} style={{
              padding: "8px 2px", borderRadius: 8, border: "none", fontSize: 10, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
              background: hardware.storage === st ? brand.color : "rgba(255,255,255,0.1)", color: hardware.storage === st ? "#000" : "#ccc",
            }}>{st}</button>
          ))}
        </div>

        <div style={labelStyle}>NETWORK — {hardware.network}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 12 }}>
          {NETWORK_OPTIONS.map((n) => (
            <button key={n} type="button" onClick={() => onHardwareChange({ ...hardware, network: n })} style={{
              padding: "6px 10px", borderRadius: 999, border: "none", fontSize: 10, fontWeight: 600, cursor: "pointer",
              background: hardware.network === n ? brand.color : "rgba(255,255,255,0.1)", color: hardware.network === n ? "#000" : "#ccc",
            }}>{n}</button>
          ))}
        </div>

        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: 10, fontSize: 11, color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>About</div>
          <div>{brand.fullName}</div>
          <div>RAM {hardware.ramGb} GB · {hardware.storage}</div>
          <div>Network: {hardware.network}</div>
        </div>
      </div>
    </div>
  );
}
