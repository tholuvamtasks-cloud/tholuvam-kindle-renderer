import { Resvg } from "@cf-wasm/resvg/workerd";

export default {
  async fetch() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1072" height="1448">
        <rect width="1072" height="1448" fill="white"/>
        <rect x="100" y="100" width="872" height="180" fill="black"/>
        <rect x="100" y="350" width="400" height="100" fill="black"/>
        <circle cx="536" cy="700" r="120" fill="black"/>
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
