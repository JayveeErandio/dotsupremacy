// src/assets/characterAssets.js

// 1. Automatically find all .svg files in ./character/ (eager: true loads their URLs immediately)
const svgModules = import.meta.glob("./green/*.svg", {
  eager: true,
  import: "default",
});

// Object that will store { body: Image, pupils: Image, hat: Image, ... }
const characterAssets = {};

// Helper to load one SVG URL into an Image
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}

// 2. Iterate through every found SVG and load it into characterAssets
export async function loadCharacterAssets() {
  const entries = Object.entries(svgModules);
  // entries looks like: [ ["./character/body.svg", "/assets/body.svg"], ... ]

  await Promise.all(
    entries.map(async ([path, url]) => {
      // Extract clean filename without folder or ".svg" (e.g. "./character/body.svg" -> "body")
      const fileName = path.split("/").pop().replace(".svg", "");
      characterAssets[fileName] = await loadImage(url);
    }),
  );

  return characterAssets;
}

export default characterAssets;
