import { ImageResponse } from "next/og";
import { getPortfolioData } from "@/lib/portfolio-data";

export const alt = "Personal portfolio preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { profile, projects } = await getPortfolioData();
  const featuredCount = projects.filter((project) => project.featured).length;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #090b18 0%, #11162b 58%, #211838 100%)",
          color: "#f2f4fb",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: "760px" }}>
          <span style={{ color: "#aabaff", fontSize: "20px", letterSpacing: "4px" }}>IT UNDERGRADUATE · PORTFOLIO</span>
          <strong style={{ marginTop: "34px", fontSize: "74px", lineHeight: 1.04 }}>{profile.name}</strong>
          <span style={{ marginTop: "23px", color: "#c2cbe0", fontSize: "30px" }}>{profile.title}</span>
          <span style={{ marginTop: "26px", color: "#a5aec3", fontSize: "22px" }}>{profile.tagline}</span>
        </div>
        <div
          style={{
            width: "220px",
            height: "300px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "25px",
            border: "1px solid rgba(220,230,255,.32)",
            borderRadius: "26px",
            background: "linear-gradient(145deg, rgba(151,173,255,.2), rgba(103,71,146,.16))",
          }}
        >
          <span style={{ color: "#aabaff", fontSize: "16px", letterSpacing: "2px" }}>SELECTED WORK</span>
          <strong style={{ fontSize: "58px" }}>{String(featuredCount).padStart(2, "0")}</strong>
          <span style={{ color: "#c2cbe0", fontSize: "18px" }}>featured projects</span>
        </div>
      </div>
    ),
    size,
  );
}
