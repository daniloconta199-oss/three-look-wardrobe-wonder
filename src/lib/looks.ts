import basic from "../assets/glam-personagem.png.asset.json";
import floral from "../assets/look-floral.png.asset.json";
import night from "../assets/look-night.png.asset.json";
import lilac from "../assets/look-lilac.png.asset.json";
import pinkDoll from "../assets/boneca-rosa.png.asset.json";
import blueDoll from "../assets/boneca-azul.png.asset.json";
import curlyDoll from "../assets/boneca-cacheado.png.asset.json";
import braidsDoll from "../assets/boneca-trancas.png.asset.json";
import brownDoll from "../assets/boneca-castanho.png.asset.json";
import pinkHair from "../assets/cabelo-rosa.png.asset.json";
import blueHair from "../assets/cabelo-azul.png.asset.json";
import curlyHair from "../assets/cabelo-cacheado.png.asset.json";
import braidsHair from "../assets/cabelo-trancas.png.asset.json";
import brownHair from "../assets/cabelo-castanho.png.asset.json";

import floralOverlay from "../assets/roupa-floral.png.asset.json";
import nightOverlay from "../assets/roupa-night.png.asset.json";
import lilacOverlay from "../assets/roupa-lilac.png.asset.json";
import pinkDressed from "../assets/base-vestida-rosa.png.asset.json";
import blueDressed from "../assets/base-vestida-azul.png.asset.json";
import curlyDressed from "../assets/base-vestida-cacheado.png.asset.json";
import braidsDressed from "../assets/base-vestida-trancas.png.asset.json";
import brownDressed from "../assets/base-vestida-castanho.png.asset.json";

export const HAIRS = [
  { id: "pink", nome: "Ondulado rosa", url: pinkDoll.url, dressedUrl: pinkDressed.url, thumbnail: pinkHair.url },
  { id: "blue", nome: "Ondulado azul", url: blueDoll.url, dressedUrl: blueDressed.url, thumbnail: blueHair.url },
  { id: "curly", nome: "Cacheado preto", url: curlyDoll.url, dressedUrl: curlyDressed.url, thumbnail: curlyHair.url },
  { id: "braids", nome: "Tranças com laços", url: braidsDoll.url, dressedUrl: braidsDressed.url, thumbnail: braidsHair.url },
  { id: "brown", nome: "Ondulado castanho", url: brownDoll.url, dressedUrl: brownDressed.url, thumbnail: brownHair.url },
] as const;
export type HairId = (typeof HAIRS)[number]["id"];

export const LOOKS = [
  { id: "floral", nome: "Look floral", url: floral.url, overlay: floralOverlay.url },
  { id: "night", nome: "Look azul brilhante", url: night.url, overlay: nightOverlay.url },
  { id: "lilac", nome: "Look lilás", url: lilac.url, overlay: lilacOverlay.url },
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