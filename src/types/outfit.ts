export const STYLE_OPTIONS = [
  'Streetwear',
  'Workwear',
  'Country/Western',
  'Minimalista',
  'Casual Urbano',
  'Old Money',
  'Techwear',
  'Grunge/Rock',
] as const;

export type StyleOption = (typeof STYLE_OPTIONS)[number];

export const OCCASION_SUGGESTIONS = [
  'Faculdade',
  'Dia a dia',
  'Encontro',
  'Rolê noturno',
  'Evento casual',
  'Viagem',
] as const;

export const CHARACTER_SUGGESTIONS = [
  'Toji Fushiguro - Jujutsu Kaisen',
  'Arthur Morgan - RDR2',
  'Enjin - Gachiakuta',
] as const;

export interface OutfitInputs {
  personagem: string;
  estilo: StyleOption;
  ocasiao1: string;
  ocasiao2: string; // "Nenhuma" when not selected
}

export interface ColorSwatch {
  nome: string;
  hex: string;
}

export interface OutfitPecas {
  parteDeCima: string;
  sobreposicao: string;
  parteDeBaixo: string;
  calcado: string;
  acessorios: string[];
}

export interface OutfitResult {
  titulo: string;
  conceito: string;
  paleta: ColorSwatch[];
  pecas: OutfitPecas;
  dicasDeStyling: string[];
}

export interface SavedOutfit {
  id: string;
  data: string; // ISO date string
  inputs: OutfitInputs;
  outfit: OutfitResult;
}
