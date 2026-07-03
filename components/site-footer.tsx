export function SiteFooter() {
  return (
    <footer className="section-tight">
      <div className="container">
        <div
          className="card"
          style={{
            padding: "1.4rem",
            display: "flex",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap"
          }}
        >
          <div className="stack" style={{ gap: "0.35rem" }}>
            <strong>Lush Flow Oils</strong>
            <span className="muted">Premium massage oils delivered with a minimum 24-hour notice.</span>
          </div>
          <div className="muted">Cash or card payment is collected on delivery.</div>
        </div>
      </div>
    </footer>
  );
}
