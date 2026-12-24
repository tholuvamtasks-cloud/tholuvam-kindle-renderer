
import { Resvg } from "@cf-wasm/resvg/workerd";

export default {
  async fetch(request, env) {
    try {
    const value = env.APPS_SCRIPT_SVG_URL;

return new Response(
  "Secret type: " + typeof value +
  "\nSecret length: " + (value ? value.length : 0)
);

      const [svgResponse, fontResponse] = await Promise.all([
        fetch(env.APPS_SCRIPT_SVG_URL, {
          redirect: "follow",
          cache: "no-store"
        }),
        fetch(
          "https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto%5Bwdth%2Cwght%5D.ttf"
        )
      ]);

      if (!svgResponse.ok) {
        return new Response("Dashboard SVG fetch failed: " + svgResponse.status, {
          status: 502
        });
      }

      if (!fontResponse.ok) {
        return new Response("Font download failed: " + fontResponse.status, {
          status: 502
        });
      }

      const svg = await svgResponse.text();
      const fontBuffer = new Uint8Array(
        await fontResponse.arrayBuffer()
      );

      if (!svg.includes("<svg")) {
        return new Response("The dashboard endpoint did not return SVG", {
          status: 502
        });
      }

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
      return new Response("Dashboard rendering error: " + error.message, {
        status: 500
      });
    }
  }
};
