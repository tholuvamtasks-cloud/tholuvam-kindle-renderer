import { Resvg } from "@cf-wasm/resvg/workerd";

export default {
  async fetch() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1072" height="1448">
        <rect width="100%" height="100%" fill="white"/>
        <text x="536" y="650"
              font-family="Arial"
              font-size="54"
              text-anchor="middle"
              fill="black">
          THOLUMAV OPERATIONS
        </text>
        <text x="536" y="730"
              font-family="Arial"
              font-size="32"
              text-anchor="middle"
              fill="black">
          PNG RENDERING TEST
        </text>
      </svg>`;

    const renderer = await Resvg.async(svg);
    const png = renderer.render().asPng();

    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store"
      }
    });
  }
};
