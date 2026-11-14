'use dom';

/**
 * DOM boundary demo — the day-one escape hatch.
 * This screen renders fixture-web's exact markup inside a native WebView
 * (a plain <div> soup, as the real Acme app ships today). The pipeline
 * ships THIS on day one while the native strangulation proceeds screen by
 * screen — the boundary moves until nothing web-only remains.
 *
 * Rule: this file is web-only by definition. Anything here can use the DOM,
 * but nothing here may pretend to be native.
 */
export default function DomDemo() {
  return (
    <div
      style={{
        fontFamily: "Inter, -apple-system, sans-serif",
        background: "#F6F5FA",
        minHeight: "100vh",
        margin: 0,
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <header style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: 9999,
            background: "linear-gradient(135deg, #6C4CF1, #4A31C7)",
            display: "inline-block",
          }}
        />
        <strong style={{ fontSize: 20, color: "#0F0D1A" }}>Acme</strong>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 12,
            color: "#FFFFFF",
            background: "#4A31C7",
            borderRadius: 9999,
            padding: "4px 12px",
          }}
        >
          DOM SHELL
        </span>
      </header>

      <section>
        <h1 style={{ fontSize: 36, lineHeight: 1.2, color: "#0F0D1A", margin: "0 0 16px" }}>
          Subscription analytics,
          <br />
          without the spreadsheet.
        </h1>
        <p style={{ fontSize: 18, color: "#3F3B52", margin: "0 0 24px" }}>
          This screen is the original web markup, running unmodified inside a native shell.
          Native navigation, gestures and the back affordance come free — the pixels stay
          pixel-identical while the native rewrite proceeds.
        </p>
        <button
          type="button"
          style={{
            background: "#6C4CF1",
            color: "#FFFFFF",
            border: 0,
            borderRadius: 10,
            padding: "12px 24px",
            fontSize: 16,
            fontWeight: 600,
            cursor: "pointer",
          }}
          onClick={() => alert("DOM events work — bridged to native transparently")}
        >
          Try the web interaction
        </button>
        <p style={{ fontSize: 12, color: "#8A8699", marginTop: 32 }}>
          Migration mode: DOM component · becomes native after strangulation · see .ocex/ledger.json
        </p>
      </section>
    </div>
  );
}
