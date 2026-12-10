"use client";

import { useState, Component, type ReactNode } from "react";
import { Brand, BRANDS } from "@/lib/types";
import WatchSimulator from "@/components/WatchSimulator";

class PageErrorBoundary extends Component<
  { children: ReactNode; onReset?: () => void },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: "100vh",
            background: "#000",
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            padding: 24,
            fontFamily: "system-ui,sans-serif",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600 }}>Something went wrong</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", textAlign: "center", maxWidth: 320 }}>
            {this.state.error.message || "Unknown error"}
          </div>
          <button
            type="button"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset?.();
            }}
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: "none",
              background: "#67e8f9",
              color: "#000",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Back to home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Home() {
  const [activeBrand, setActiveBrand] = useState<Brand | null>(null);

  const closeWatch = () => {
    // Defer so YouTube player can unmount cleanly
    try {
      setActiveBrand(null);
    } catch {
      window.location.href = "/";
    }
  };

  return (
    <PageErrorBoundary onReset={() => setActiveBrand(null)}>
      {/* Landing always mounted underneath so close is stable */}
      <div
        style={{
          minHeight: "100vh",
          background: "#000",
          color: "#fff",
          fontFamily: "system-ui,sans-serif",
          visibility: activeBrand ? "hidden" : "visible",
          pointerEvents: activeBrand ? "none" : "auto",
          position: activeBrand ? "fixed" : "relative",
          inset: activeBrand ? 0 : undefined,
        }}
        aria-hidden={!!activeBrand}
      >
        <main style={{ maxWidth: 480, margin: "0 auto", padding: "40px 16px" }}>
          <header style={{ textAlign: "center", marginBottom: 32 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 12px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                fontSize: 11,
                color: "rgba(255,255,255,0.5)",
                marginBottom: 16,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399" }} />
              Live Simulator
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 700, margin: "0 0 8px", lineHeight: 1.2 }}>
              Android Smartwatch
              <span style={{ display: "block", color: "#67e8f9" }}>Launcher</span>
            </h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 14, margin: 0 }}>
              Samsung · boAt · Fire-Boltt — click to launch
            </p>
          </header>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            {(Object.keys(BRANDS) as Brand[]).map((id) => {
              const brand = BRANDS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveBrand(id)}
                  style={{
                    width: "100%",
                    borderRadius: 16,
                    padding: 16,
                    textAlign: "left",
                    border: "1px solid rgba(255,255,255,0.1)",
                    cursor: "pointer",
                    background: `linear-gradient(135deg, ${brand.color}33 0%, #111 70%)`,
                    color: "#fff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div
                      style={{
                        width: 64,
                        height: 72,
                        borderRadius: 18,
                        padding: 3,
                        flexShrink: 0,
                        background: `linear-gradient(145deg, ${brand.bezel}, #666)`,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          borderRadius: 15,
                          background: "#000",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <div style={{ fontSize: 14, fontWeight: 300 }}>14:32</div>
                        <div style={{ fontSize: 8, color: "rgba(255,255,255,0.4)" }}>SAT 6</div>
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{brand.name}</div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "rgba(255,255,255,0.45)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {brand.description}
                      </div>
                      <div
                        style={{
                          display: "inline-block",
                          marginTop: 8,
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "4px 12px",
                          borderRadius: 999,
                          background: brand.color,
                          color: "#000",
                        }}
                      >
                        Launch Watch →
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <a
            href="/browser"
            style={{
              display: "block",
              textDecoration: "none",
              color: "#fff",
              marginBottom: 40,
              borderRadius: 16,
              padding: 16,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "linear-gradient(135deg, #4285f433 0%, #111 70%)",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 600 }}>Own Browser</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 2 }}>
              Tabs, DevTools, cookies — own engine
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: 8,
                fontSize: 11,
                fontWeight: 600,
                padding: "4px 12px",
                borderRadius: 999,
                background: "#8ab4f8",
                color: "#000",
              }}
            >
              Open Browser →
            </div>
          </a>

          <footer style={{ textAlign: "center", color: "rgba(255,255,255,0.25)", fontSize: 12 }}>
            <p style={{ margin: 0 }}>Next.js · Supabase · Vercel</p>
          </footer>
        </main>
      </div>

      {activeBrand ? (
        <WatchSimulator brandId={activeBrand} onClose={closeWatch} />
      ) : null}
    </PageErrorBoundary>
  );
}
