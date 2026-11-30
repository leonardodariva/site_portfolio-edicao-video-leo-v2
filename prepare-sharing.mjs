import { readFile, writeFile } from "node:fs/promises";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const productionUrl = process.env.VERCEL_ENV === "production" && "https://ohnardo.vercel.app";
const siteUrl = process.env.SITE_URL || productionUrl || (vercelHost && `https://${vercelHost}`);

if (siteUrl) {
  const { origin } = new URL(siteUrl);
  for (const page of ["index.html", "en.html"]) {
    const file = new URL(`./dist/${page}`, import.meta.url);
    const html = await readFile(file, "utf8");
    const updated = html.replace(
      /(<meta property="og:image" content=")(?:https?:\/\/[^/"]+)?(\/assets\/share-(?:pt|en)\.jpg)(")/,
      (_, prefix, asset, suffix) => `${prefix}${origin}${asset}${suffix}`,
    );
    await writeFile(file, updated);
  }
}
