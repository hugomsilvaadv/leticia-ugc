import type { LinktreeConfig, LinktreeText } from "./linktree-model";

const formats = [
  ["provadores", "Provadores", "Experiência real com peças, caimento, detalhes e sugestões de uso."],
  ["reviews", "Reviews de produtos", "Opiniões e demonstrações em uma linguagem natural e próxima."],
  ["videos", "Vídeos de divulgação", "Reels, vídeos curtos e conteúdo UGC para apresentar a sua marca."],
  ["fotografia", "Fotos com produtos", "Fotografias que valorizam os detalhes e a identidade do produto."],
  ["looks", "Combinações de looks", "Ideias de styling e diferentes formas de usar as peças."],
  ["beleza", "Beleza e maquiagem", "Tutoriais, aplicações, rotinas de make e skincare."],
  ["unboxing", "Unboxing e primeiras impressões", "Apresentação da embalagem, dos detalhes e da experiência de descoberta."],
  ["lifestyle", "Lifestyle e demonstrações", "Produtos inseridos na rotina, com autenticidade e contexto."],
  ["redes", "Conteúdo para redes sociais", "Fotos e vídeos pensados para Reels, Stories e posts da marca."],
] as const;

// One-time, deterministic upgrade for both the persisted CMS and the fallback.
// No existing disk snapshot is overwritten until the editor explicitly saves.
export function upgradeLinktree(input: LinktreeConfig): LinktreeConfig {
  if (input.presentationVersion === 1) return input;
  const config = structuredClone(input);
  const setText = (key: string, text: string, style?: Partial<LinktreeText>) => {
    config.texts[key] = { ...(config.texts[key] ?? config.texts.heroDescription), text, ...style };
  };
  setText("heroTitle", "By Leticia Fernanda", { x: 0, y: 0, size: 56 });
  setText("heroButtonPackages", "Conheça meus serviços");
  setText("portfolioEyebrow", "Portfólio");
  setText("portfolioTitle", "Conteúdo que aproxima");
  setText("portfolioSubtitle", "Exemplos de vídeos de divulgação de produtos, com uma abordagem autêntica e natural.");
  setText("servicesEyebrow", "Possibilidades de parceria");
  setText("servicesTitle", "Como posso ajudar sua marca");
  setText("servicesSubtitle", "Crio conteúdos autênticos e estratégicos para aproximar marcas e pessoas, respeitando a identidade de cada produto.");
  setText("footerTitle", "Sua marca, contada de um jeito autêntico.", { color: "#783c3b", x: 0, y: 0 });
  setText("footerDescription", "Vamos transformar a essência da sua marca em conteúdos que encantam, conectam e inspiram? Me conte o que você tem em mente!", { color: "#57433f", x: 0, y: 0 });
  setText("footerLocation", config.texts.footerLocation?.text ?? "", { color: "#57433f", x: 0, y: 0 });
  setText("footerInstagram", "@by.leticiafernanda", { color: "#783c3b" });
  setText("footerEmail", config.texts.footerEmail.text, { color: "#783c3b" });
  config.links = config.links.map(l => l.id === "services" || l.href === "#pacotes"
    ? { ...l, label: "Conheça meus serviços", labelKey: "heroButtonPackages", href: "#pacotes" }
    : l);
  const instagram = config.socials.find(l => l.id === "instagram" || /instagram\.com/i.test(l.href));
  const updatedInstagram = { id: instagram?.id ?? "instagram", labelKey: "footerInstagram", label: "@by.leticiafernanda", href: "https://www.instagram.com/by.leticiafernanda/", enabled: true };
  config.socials = instagram ? config.socials.map(l => l.id === instagram.id ? updatedInstagram : l) : [...config.socials, updatedInstagram];
  config.media.profile = { url: "/portfolio/leticia-fernanda.jpg", positionX: 50, positionY: 45, zoom: 100, opacity: 100, fit: "cover" };
  const videos = [1, 2, 3].map(n => ({
    id: "divulgacao-" + n, title: "Divulgação de produtos " + String(n).padStart(2, "0"),
    description: "", enabled: true, type: "Vídeo" as const,
    media: { url: "/portfolio/divulgacao-" + n + ".mp4", poster: "/portfolio/divulgacao-" + n + ".jpg", positionX: 50, positionY: 50, zoom: 100, opacity: 100, fit: "contain" as const },
  }));
  config.videos = [...videos, ...config.videos.filter(v => !videos.some(n => n.id === v.id)).map(v => ({ ...v, enabled: false }))];
  const href = config.links.find(l => l.id === "contact")?.href || "https://wa.me/5531995309352";
  // Remove obsolete package copy and prices from the editor as well as the public projection.
  for (const service of config.services) {
    for (const key of [service.nameKey, service.highlightKey, service.descriptionKey, service.priceKey]) delete config.texts[key];
  }
  config.services = formats.map(([id, title, description]) => {
    const prefix = "format_" + id + "_";
    setText(prefix + "title", title, { font: "Georgia", size: 24, color: "#783c3b", weight: 600, align: "left", x: 0, y: 0 });
    setText(prefix + "description", description, { size: 15, color: "#57433f", align: "left", x: 0, y: 0 });
    setText(prefix + "empty", "");
    return { id, nameKey: prefix + "title", highlightKey: prefix + "title", descriptionKey: prefix + "description", priceKey: prefix + "empty", href, enabled: true };
  });
  config.presentationVersion = 1;
  return config;
}
