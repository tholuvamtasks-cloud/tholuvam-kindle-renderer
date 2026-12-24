import { Resvg } from "@cf-wasm/resvg/workerd";

export default {
  async fetch() {
    const fontUrl =
      "https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/Roboto%5Bwdth%2Cwght%5D.ttf";

    const fontResponse = await fetch(fontUrl);

    if (!fontResponse.ok) {
      return new Response("Font download failed", { status: 502 });
    }

    const fontBuffer = new Uint8Array(
      await fontResponse.arrayBuffer()
    );

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1072" height="1448">
        <rect width="100%" height="100%" fill="white"/>
        <text x="536" y="600"
              font-family="Roboto"
              font-size="64"
              font-weight="700"
              text-anchor="middle"
              fill="black">
          THOLUMAV OPERATIONS
        </text>
        <text x="536" y="700"
              font-family="Roboto"
              font-size="38"
              text-anchor="middle"
              fill="black">
          TEXT RENDERING TEST
        </text>
        <rect x="100" y="780" width="872" height="8" fill="black"/>
      </svg>`;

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
        "Cache-Control": "no-store"
      }
    });
  }
};
