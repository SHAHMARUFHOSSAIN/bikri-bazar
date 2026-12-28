import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111111",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            backgroundColor: "#FB5300",
          }}
        />
        <svg
          width="116"
          height="116"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 2L32 10V26L18 34L4 26V10L18 2Z"
            stroke="#FFFFFF"
            strokeWidth="2.1"
          />
          <path
            d="M13 11.5H19.5C21.8 11.5 23.2 12.7 23.2 14.6C23.2 16.1 22.1 17.2 20.5 17.6C22.4 18.1 23.8 19.3 23.8 21.2C23.8 23.4 22.1 24.8 19.6 24.8H13V11.5Z"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <path d="M13 17.7H20.4" stroke="#FB5300" strokeWidth="2.4" />
          <circle cx="18" cy="6.2" r="2" fill="#FB5300" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
