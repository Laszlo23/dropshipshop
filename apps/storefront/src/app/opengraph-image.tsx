import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at top left, #a13aff 0%, #130b1f 55%, #07040c 100%)",
          color: "#ffffff",
          fontSize: 56,
          fontWeight: 700
        }}
      >
        VelvetBox - Premium Intimacy Wellness
      </div>
    ),
    size
  );
}
