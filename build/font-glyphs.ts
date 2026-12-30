import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { FontFamilyManualOverride } from "@nuxt/fonts";
import subsetFont from "subset-font";

// Include every source/content character so new articles are covered on rebuild.
export function collectFontGlyphs(rootUrl: URL): string {
  const root = fileURLToPath(rootUrl);
  const characters = new Set<string>();
  for (let code = 32; code < 127; code++)
    characters.add(String.fromCodePoint(code));

  const addFile = (file: string) => {
    for (const character of readFileSync(file, "utf8")) {
      if (character.codePointAt(0)! >= 32) characters.add(character);
    }
  };
  for (const directory of ["components", "pages", "content"]) {
    for (const file of readdirSync(join(root, directory), {
      recursive: true,
    })) {
      if (typeof file === "string" && /\.(vue|md)$/.test(file)) {
        addFile(join(root, directory, file));
      }
    }
  }
  for (const file of ["app.vue", "nuxt.config.ts"]) addFile(join(root, file));
  return [...characters].sort().join("");
}

export async function localFontFaces(
  rootUrl: URL,
): Promise<FontFamilyManualOverride[]> {
  const root = fileURLToPath(rootUrl);
  const packageRoot = join(
    root,
    "node_modules/@fontsource-variable/noto-sans-tc",
  );
  // Each @font-face block in the package stylesheet pairs a file with its range.
  const sources = [
    ...readFileSync(join(packageRoot, "wght.css"), "utf8").matchAll(
      /url\(([^)]+\.woff2)\)[^}]*?unicode-range:\s*([^;]+);/g,
    ),
  ].map(([, file, unicode]) => ({ file: file!, unicode: unicode! }));
  if (!sources.length) throw new Error("No font faces found in wght.css");
  const glyphs = [...collectFontGlyphs(rootUrl)];
  const cacheRoot = join(root, "node_modules/.cache/site-fonts");
  mkdirSync(cacheRoot, { recursive: true });
  const subsetterVersion = readFileSync(
    join(root, "node_modules/subset-font/package.json"),
    "utf8",
  );
  const faces: FontFamilyManualOverride[] = [];

  for (const { file, unicode } of sources) {
    const intervals = unicode.split(",").map((range) => {
      const [start, end = start] = range.trim().slice(2).split("-");
      return [parseInt(start!, 16), parseInt(end!, 16)] as const;
    });
    const included = glyphs.filter((character) => {
      const code = character.codePointAt(0)!;
      return intervals.some(([start, end]) => code >= start && code <= end);
    });
    if (
      !included.some(
        (character) => !/[\p{White_Space}\p{Format}]/u.test(character),
      )
    )
      continue;

    const original = readFileSync(join(packageRoot, file));
    const text = included.join("");
    // Some provider ranges include characters without outlines in this face.
    // Let the system fallback render them instead of emitting an empty font.
    const sfnt = await subsetFont(original, text, {
      targetFormat: "sfnt",
      variationAxes: { wght: 500 },
    });
    let hasOutlines = true;
    let glyphCount = 0;
    for (let i = 0; i < sfnt.readUInt16BE(4); i++) {
      const offset = 12 + i * 16;
      if (sfnt.toString("ascii", offset, offset + 4) === "glyf") {
        hasOutlines = sfnt.readUInt32BE(offset + 12) > 0;
      }
      if (sfnt.toString("ascii", offset, offset + 4) === "maxp") {
        glyphCount = sfnt.readUInt16BE(sfnt.readUInt32BE(offset + 8) + 4);
      }
    }
    if (!hasOutlines || glyphCount <= 1) continue;
    // The site uses four discrete weights; avoid shipping the full variable axis.
    for (const weight of [400, 500, 700, 900]) {
      const hash = createHash("sha256")
        .update(original)
        .update(text)
        .update(String(weight))
        .update(subsetterVersion)
        .digest("hex");
      const output = join(cacheRoot, `${hash}.woff2`);
      if (!existsSync(output)) {
        writeFileSync(
          output,
          await subsetFont(original, text, {
            targetFormat: "woff2",
            variationAxes: { wght: weight },
          }),
        );
      }
      faces.push({
        name: "Noto Sans TC",
        src: pathToFileURL(output).href,
        weight,
        style: "normal",
        display: "optional",
        unicodeRange: included
          .map((character) => `U+${character.codePointAt(0)!.toString(16)}`)
          .join(","),
      });
    }
  }
  return faces;
}
