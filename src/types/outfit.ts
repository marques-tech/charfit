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

export type ThirdPieceMode = 'opcional' | 'sem' | 'com';

export interface OutfitInputs {
  personagem: string;
  estilo: StyleOption;
  ocasiao1: string;
  ocasiao2: string; // "Nenhuma" when not selected
  terceiraPeca?: ThirdPieceMode;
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

export type WardrobeCategory =
  | 'partesDeCima'
  | 'jaquetas'
  | 'partesDeBaixo'
  | 'calcados'
  | 'acessorios';

export type WardrobeInventory = Record<WardrobeCategory, string[]>;

export const WARDROBE_SECTIONS: Array<{ key: WardrobeCategory; label: string; placeholder: string }> = [
  { key: 'partesDeCima', label: 'Partes de cima', placeholder: 'Ex.: Camiseta básica bege' },
  { key: 'jaquetas', label: 'Terceiras peças / Jaquetas', placeholder: 'Ex.: Overshirt cinza' },
  { key: 'partesDeBaixo', label: 'Partes de baixo', placeholder: 'Ex.: Calça chino areia' },
  { key: 'calcados', label: 'Calçados', placeholder: 'Ex.: Tênis Vans preto' },
  { key: 'acessorios', label: 'Acessórios', placeholder: 'Ex.: Relógio prata minimalista' },
];

export const DEFAULT_WARDROBE: WardrobeInventory = {
  partesDeCima: [
    'Camiseta básica preta',
    'Camiseta básica branca',
    'Camiseta básica cinza-escuro',
    'Camiseta básica verde',
    'Camiseta preta da faculdade (UNIFEI com detalhes laranja)',
  ],
  jaquetas: [
    'Jaqueta bomber branca',
    'Jaqueta de couro marrom',
    'Jaqueta jeans',
    'Jaqueta preta e cinza',
  ],
  partesDeBaixo: [
    'Calça preta alinhada (mais arrumada)',
    'Calça cargo',
    'Calça jeans baggy clara',
    'Calça tactel preta',
    'Bermuda preta',
  ],
  calcados: [
    'Bota Chelsea marrom café',
    'Bota Chelsea cor areia',
    'Tênis Nike Air Force 1 branco',
    'Tênis Olympikus verde-oliva',
  ],
  acessorios: [
    'Correntes e argolas em aço inox/prata (PROIBIDO dourado)',
    'Cinto preto',
    'Boné vermelho',
    'Chapéu marrom',
  ],
};
