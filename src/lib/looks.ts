import basic from "../assets/glam-personagem.png.asset.json";
import floral from "../assets/look-floral.png.asset.json";
import night from "../assets/look-night.png.asset.json";
import lilac from "../assets/look-lilac.png.asset.json";

// Complete illustrations only: experimental hair and garment overlays stay out of the game.
export const LOOKS = [
  { id: "floral", nome: "Look floral", url: floral.url },
  { id: "night", nome: "Look azul brilhante", url: night.url },
  { id: "lilac", nome: "Look lilás", url: lilac.url },
] as const;

export type LookId = "basic" | (typeof LOOKS)[number]["id"];
export function isLookId(value: unknown): value is LookId {
  return value === "basic" || LOOKS.some((look) => look.id === value);
}
export function lookUrl(id: LookId) {
  return LOOKS.find((look) => look.id === id)?.url ?? basic.url;
}
export function randomLook(random: number): LookId {
  return (LOOKS[Math.min(LOOKS.length - 1, Math.max(0, Math.floor(random * LOOKS.length)))] ?? LOOKS[0]).id;
}
