const svgModules = import.meta.glob("./*.svg", {
  eager: true,
  import: "default",
});

const blueBall = {};

// Helper to load one SVG URL into an Image
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}

// 2. Iterate through every found SVG and load it into blueBall
export async function loadBlueBall() {
  const entries = Object.entries(svgModules);
  // entries looks like: [ ["./character/body.svg", "/assets/body.svg"], ... ]

  await Promise.all(
    entries.map(async ([path, url]) => {
      // Extract clean filename without folder or ".svg" (e.g. "./character/body.svg" -> "body")
      const fileName = path.split("/").pop().replace(".svg", "");
      blueBall[fileName] = await loadImage(url);
    }),
  );

  return blueBall;
}

export default blueBall;
