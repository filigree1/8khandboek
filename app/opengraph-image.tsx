import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt =
  "Het €8K Handboek — een jaar geleden €5M waardering, vandaag failliet. Hier zijn de lessen.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont(weight: 400 | 700) {
  // Fetch Inter via Google Fonts using an older Safari UA that gets a TTF
  // back (Satori inside ImageResponse can't read woff2). Falls back to the
  // Geist TTF bundled with @vercel/og if Google is unreachable at build.
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Inter:wght@${weight}&display=swap`,
      {
        headers: {
          "user-agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 9_0 like Mac OS X) AppleWebKit/600.1.4",
        },
      },
    ).then((r) => r.text());
    const m = css.match(/src:\s*url\((https:[^)]+\.ttf)\)/);
    if (m) return await fetch(m[1]).then((r) => r.arrayBuffer());
  } catch {
    /* fall through to local Geist */
  }
  const geistPath = join(
    process.cwd(),
    "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf",
  );
  return readFile(geistPath);
}

export default async function Image() {
  const [fontRegular, fontBold] = await Promise.all([
    loadFont(400),
    loadFont(700),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(194,65,12,0.22) 0%, rgba(15,15,20,0) 60%), #0F0F14",
          color: "#F5EDE3",
          padding: "80px 96px",
          fontFamily: "Inter",
          position: "relative",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(245,237,227,0.55)",
            display: "flex",
          }}
        >
          Het €8K Handboek
        </div>

        <div
          style={{
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Een jaar geleden:</span>
            <span>€5 miljoen waardering.</span>
            <span style={{ color: "#E8946A" }}>Vandaag: failliet.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              color: "rgba(245,237,227,0.65)",
              maxWidth: 880,
              display: "flex",
            }}
          >
            Wij betaalden €8.250 voor begeleiding. Hier zijn de lessen — voor
            €297.
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: 96,
            bottom: 70,
            fontSize: 20,
            color: "rgba(245,237,227,0.5)",
            display: "flex",
          }}
        >
          8khandboek.nl
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: fontRegular, weight: 400, style: "normal" },
        { name: "Inter", data: fontBold, weight: 700, style: "normal" },
      ],
    },
  );
}
