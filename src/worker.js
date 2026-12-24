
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

     const html = await svgResponse.text();

return Response.json({
  contentType: svgResponse.headers.get("content-type"),
  pageTitle: (html.match(/<title[^>]*>(.*?)<\/title>/is) || [])[1] || "No title",
  hasGoogleSignIn: /accounts\.google\.com|ServiceLogin/i.test(html),
  hasAppsScriptError: /Exception:|Script function not found|Authorization required/i.test(html),
  hasTholuvamText: /THOLUMAV OPERATIONS/i.test(html),
  hasSvgText: /DAILY OPERATIONS OVERVIEW/i.test(html)
});

      const fontBuffer = new Uint8Array(
        await fontResponse.arrayBuffer()
      );

      // Convert the live SVG dashboard into PNG.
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
