import { isVideoFile } from "@/lib/media";
import { imageDimensions } from "@/lib/image-validation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import fs from "node:fs/promises";
import path from "node:path";
import { isPublishedLinktree } from "@/lib/linktree-model";
import { readLinktree } from "@/lib/linktree-store";
import LinktreeView from "@/components/LinktreeView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Portfólio UGC | By Leticia Fernanda",
  description: "Portfólio UGC de Leticia Fernanda — moda, beleza e lifestyle.",
  alternates: { canonical: "/linktree" },
  openGraph: { url: "/linktree", title: "Portfólio UGC | By Leticia Fernanda" },
  robots: { index: true, follow: true },
};
export default async function LinktreePage() {
  const config = await readLinktree();
  if (
    process.env.NODE_ENV === "production" &&
    !isPublishedLinktree(config.provenance.kind)
  )
    notFound();
  const urls = [
    ...new Set([
      config.background.url,
      ...Object.values(config.media).map((m) => m.url),
      ...config.videos.map((v) => v.media.url),
    ]),
  ];
  const missingMedia = (
    await Promise.all(
      urls.map(async (url) => {
        if (!url.startsWith("/") || url.startsWith("/api/")) return null;
        try {
          const root = await fs.realpath(path.join(process.cwd(), "public"));
          const pathname = decodeURIComponent(
            new URL(url, "https://byleticia.com.br").pathname,
          );
          const file = await fs.realpath(path.resolve(root, "." + pathname));
          if (!file.startsWith(root + path.sep)) return url;
          if (isVideoFile(url)) {
            if (!(await fs.stat(file)).isFile()) return url;
          } else {
            await imageDimensions(await fs.readFile(file));
          }
          return null;
        } catch {
          return url;
        }
      }),
    )
  ).filter((url): url is string => !!url);
  return <LinktreeView config={config} missingMedia={missingMedia} />;
}
