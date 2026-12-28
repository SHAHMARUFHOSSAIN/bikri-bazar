import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          padding: "70px 80px",
          borderTop: "14px solid #FB5300",
          borderBottom: "14px solid #111111",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 96,
              height: 96,
              backgroundColor: "#111111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="66"
              height="66"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M18 2L32 10V26L18 34L4 26V10L18 2Z" stroke="#FFFFFF" strokeWidth="2.1" />
              <path
                d="M13 11.5H19.5C21.8 11.5 23.2 12.7 23.2 14.6C23.2 16.1 22.1 17.2 20.5 17.6C22.4 18.1 23.8 19.3 23.8 21.2C23.8 23.4 22.1 24.8 19.6 24.8H13V11.5Z"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
              <path d="M13 17.7H20.4" stroke="#FB5300" strokeWidth="2.4" />
              <circle cx="18" cy="6.2" r="2" fill="#FB5300" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: "0.14em", color: "#111111", display: "flex" }}>
              BIKRI BAZAR
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.28em", color: "#FB5300", marginTop: 6, display: "flex" }}>
              CURATED MARKETPLACE • DHAKA
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#111111", lineHeight: 1.2, display: "flex" }}>
            Smart Gadgets, Fashion, Organic Groceries &amp; Home Essentials
          </div>
          <div style={{ fontSize: 26, color: "#3F4045", display: "flex" }}>
            100% Verified Quality • Cash on Delivery Nationwide in Bangladesh
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              backgroundColor: "#FB5300",
              color: "#FFFFFF",
              padding: "14px 32px",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.12em",
              display: "flex",
            }}
          >
            WWW.BIKRIBAZAR.COM
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#111111", display: "flex" }}>
            24H EXPRESS DELIVERY • 7-DAY RETURN
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
