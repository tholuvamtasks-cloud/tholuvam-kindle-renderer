
import { Resvg } from "@cf-wasm/resvg/workerd";

export default {
  async fetch(request, env) {
    try {
      const dashboardUrl = env.APPS_SCRIPT_SVG_URL;

      if (!dashboardUrl) {
        return new Response("Missing dashboard URL secret", {
          status: 500
        });
      }

      // Fetch the latest dashboard SVG and Roboto font.
      const [svgResponse, fontResponse] = await Promise.all([
        fetch(dashboardUrl, {
          redirect: "follow",
          cache: "no-store"
        }),
        fetch(
          "https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto%5Bwdth%2Cwght%5D.ttf"
        )
      ]);

      if (!svgResponse.ok) {
        return new Response(
          "Dashboard SVG fetch failed: " + svgResponse.status,
          { status: 502 }
        );
      }

      if (!fontResponse.ok) {
        return new Response(
          "Font download failed: " + fontResponse.status,
          { status: 502 }
        );
      }

      const body = (await svgResponse.text()).trim();

return Response.json({
  status: svgResponse.status,
  contentType: svgResponse.headers.get("content-type"),
  responseLength: body.length,
  containsSvg: /<svg[\s>]/i.test(body),
  looksLikeHtml: /<html|<!doctype html/i.test(body),
  isGoogleSignIn: /Google Drive: Sign-in|accounts\.google\.com|ServiceLogin/i.test(body),
  hasDashboardTitle: /THOLUMAV OPERATIONS/i.test(body),
  hasSvgHeading: /DAILY OPERATIONS OVERVIEW/i.test(body)
});

      const fontBuffer = new Uint8Array(
        await fontResponse.arrayBuffer()
      );

      // Convert SVG into a Kindle-compatible PNG.
      const renderer = await Resvg.async(svg, {
        font: {
          fontBuffers: [fontBuffer],
          defaultFontFamily: "Roboto"
        }
      });

      const png = renderer.render().asPng();

      return new Response(png, {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "no-store",
          "Access-Control-Allow-Origin": "*"
        }
      });

    } catch (error) {
      return new Response(
        "Dashboard rendering error: " + error.message,
        { status: 500 }
      );
    }
  }
};
