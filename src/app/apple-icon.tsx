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
          background: "#071725",
          position: "relative",
        }}
      >
        {/* Cream paper edge peeking on right */}
        <div
          style={{
            position: "absolute",
            right: 18,
            top: 22,
            bottom: 22,
            width: 24,
            borderRadius: 12,
            background: "#f3efe3",
          }}
        />
        {/* PSU Navy hardcover */}
        <div
          style={{
            width: 136,
            height: 152,
            marginRight: 10,
            borderRadius: 18,
            background: "#0c2236",
            border: "4px solid #19a7c4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* Left spine stripe */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 22,
              borderTopLeftRadius: 14,
              borderBottomLeftRadius: 14,
              background: "#071725",
              borderRight: "2px solid rgba(25, 167, 196, 0.45)",
            }}
          />
          {/* Inner manila frame */}
          <div
            style={{
              width: 84,
              height: 118,
              marginLeft: 18,
              borderRadius: 8,
              border: "2px solid rgba(217, 189, 143, 0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#f3efe3",
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: "-0.04em",
            }}
          >
            W
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
