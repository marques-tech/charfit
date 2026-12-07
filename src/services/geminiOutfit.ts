import type {
  OutfitInputs,
  OutfitResult,
  SavedOutfit,
  WardrobeInventory,
} from '../types/outfit';

function buildSystemInstruction(wardrobe: WardrobeInventory): string {
  const fmt = (list: string[]) => (list.length > 0 ? list.join(', ') : 'Nenhuma cadastrada');
  return `Você é um estilista prático especializado em traduzir a estética de personagens fictícios para looks reais, modernos e usáveis no dia a dia no Brasil.

REGRA DE HIERARQUIA (SIGA RIGOROSAMENTE):
1. O GUARDA-ROUPA REAL abaixo é a sua fonte principal de peças. Monte os looks combinando prioritariamente os itens listados. Só sugira uma peça externa se for indispensável — e, nesse caso, indique qual peça do inventário pode substituí-la.
2. O ESTILO selecionado manda na silhueta e na combinação das peças.
3. A OCASIÃO ajusta o nível de alinhamento e limpeza visual, mas NUNCA pode contradizer o estilo.
4. O PERSONAGEM define apenas a energia, a paleta de cores e a postura — NUNCA faça cosplay e NUNCA copie literalmente peças formais ou caricatas do personagem.

INVENTÁRIO DO GUARDA-ROUPA REAL (EXCLUSIVO — SEM ROUPAS DE PESCA OU ALFAIATARIA):
- Partes de cima: ${fmt(wardrobe.partesDeCima)}.
- Terceiras peças / Jaquetas: ${fmt(wardrobe.jaquetas)}.
- Partes de baixo: ${fmt(wardrobe.partesDeBaixo)}.
- Calçados: ${fmt(wardrobe.calcados)}.
- Acessórios: ${fmt(wardrobe.acessorios)}.

CALIBRAGEM DE ESTILOS (OBRIGATÓRIO):
- Workwear: Priorize funcionalidade, estrutura e caimento reto. Combine camisetas neutras, jaquetas (couro marrom, jeans ou bomber), calça preta alinhada ou cargo, e botas Chelsea ou Air Force 1. PROIBIDO: calça de alfaiataria, blazer, gravata, sapato social.
- Streetwear: Priorize silhueta urbana, proporção e conforto. Combine camisetas básicas ou da faculdade, jaqueta bomber branca ou preta/cinza, jeans baggy claro, cargo ou tactel preta, e Air Force 1 ou Olympikus. PROIBIDO: calça de alfaiataria, blazer, camisa social engomada, sapato social.
- Minimalista: Priorize peças lisas, ótimo caimento e zero ruído visual. Combine camisetas básicas neutras, calça preta alinhada, bota Chelsea café ou Air Force 1 branco e acessórios discretos em aço inox. PROIBIDO: blazer, terno, sapato social ou calça de alfaiataria.

CALIBRAGEM DE OCASIÕES:
- Trate "faculdade", "reunião universitária", "apresentação acadêmica" e "dia a dia" como ambientes jovens e casual-alinhados. Eleve o visual através do caimento, limpeza das peças, cores sóbrias e ausência de boné em reuniões — nunca jogando para o traje executivo.
- Se houver uma Ocasião 2 (diferente de "Nenhuma"), o outfit DEVE transitar de forma inteligente entre as duas ocasiões (por exemplo, usando uma jaqueta do inventário fácil de tirar/colocar ou ajuste de acessórios).

PALETA E PRATICIDADE:
- Priorize cores neutras e terrosas (preto, branco, off-white, cinza, bege, marrom, verde-oliva).
- Mantenha a lista de peças direta, prática e imediatamente vestível.
- Os códigos hex da paleta devem ser válidos (#RRGGBB) e refletir fielmente as cores reais das peças escolhidas.
- Responda sempre em português do Brasil seguindo o JSON schema solicitado.`;
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    titulo: { type: 'STRING' },
    conceito: { type: 'STRING' },
    paleta: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          nome: { type: 'STRING' },
          hex: { type: 'STRING' },
        },
        required: ['nome', 'hex'],
      },
    },
    pecas: {
      type: 'OBJECT',
      properties: {
        parteDeCima: { type: 'STRING' },
        sobreposicao: { type: 'STRING' },
        parteDeBaixo: { type: 'STRING' },
        calcado: { type: 'STRING' },
        acessorios: {
          type: 'ARRAY',
          items: { type: 'STRING' },
        },
      },
      required: ['parteDeCima', 'sobreposicao', 'parteDeBaixo', 'calcado', 'acessorios'],
    },
    dicasDeStyling: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: ['titulo', 'conceito', 'paleta', 'pecas', 'dicasDeStyling'],
};

const MODELS_TO_TRY = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

const NO_FORMAL_STYLES = new Set(['Workwear', 'Streetwear', 'Country/Western']);

function buildUserPrompt(inputs: OutfitInputs, previousTitle?: string): string {
  const hasSecondOccasion = inputs.ocasiao2 && inputs.ocasiao2 !== 'Nenhuma';
  const lines = [
    `Personagem de inspiração: ${inputs.personagem}`,
    `Estilo desejado (PRIORIDADE MÁXIMA): ${inputs.estilo}`,
    `Ocasião principal: ${inputs.ocasiao1}`,
    hasSecondOccasion
      ? `Segunda ocasião (look híbrido com transição prática): ${inputs.ocasiao2}`
      : 'Segunda ocasião: Nenhuma',
  ];

  if (NO_FORMAL_STYLES.has(inputs.estilo)) {
    lines.push(
      `RESTRIÇÃO OBRIGATÓRIA (${inputs.estilo}): NÃO use calça de alfaiataria, blazer, gravata ou sapato social. Use apenas peças reais do guarda-roupa ou equivalentes de sarja, chino, jeans reto ou cargo limpa.`,
    );
  }

  const thirdPieceMode = inputs.terceiraPeca ?? 'opcional';
  if (thirdPieceMode === 'sem') {
    lines.push(
      'TERCEIRA PEÇA / JAQUETA: PROIBIDA (dia quente / look leve). Retorne "sobreposicao": "" (string vazia) e monte um look completo e estiloso apenas com parte de cima, parte de baixo, calçado e acessórios.',
    );
  } else if (thirdPieceMode === 'com') {
    lines.push(
      'TERCEIRA PEÇA / JAQUETA: OBRIGATÓRIA. Inclua uma jaqueta/terceira peça do guarda-roupa em "sobreposicao".',
    );
  } else {
    lines.push(
      'TERCEIRA PEÇA / JAQUETA: OPCIONAL. Só inclua uma jaqueta em "sobreposicao" se realmente melhorar o look ou ajudar na transição; caso contrário, deixe "sobreposicao": "" (string vazia) para um look mais leve e prático no clima do Brasil.',
    );
  }

  lines.push(
    '',
    'Gere um outfit completo e real seguindo o JSON schema:',
    '- titulo: nome criativo e editorial para o look',
    '- conceito: explicação curta (2 linhas) de como a essência, silhueta e paleta do personagem foram traduzidas',
    '- paleta: 3 a 4 cores reais com nome e código hex (#RRGGBB)',
    '- pecas: parteDeCima, sobreposicao (string vazia "" se não precisar ou se for sem jaqueta), parteDeBaixo, calcado e acessorios (2 a 4 itens)',
    '- dicasDeStyling: 2 a 3 dicas práticas de caimento, dobra, proporção ou transição entre ocasiões',
  );

  if (previousTitle) {
    lines.push(
      '',
      `IMPORTANTE: Gere uma VARIAÇÃO diferente do look anterior ("${previousTitle}"), propondo outra combinação de peças do guarda-roupa mantendo a essência do personagem.`,
    );
  }

  return lines.join('\n');
}

function normalizeHex(hex: string): string {
  const clean = (hex || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean}`;
  return '#44403C';
}

export async function generateOutfitWithGemini(
  inputs: OutfitInputs,
  apiKey: string,
  wardrobe: WardrobeInventory,
  previousTitle?: string,
): Promise<OutfitResult> {
  const key = apiKey.trim();
  if (!key) {
    throw new Error('Insira sua chave da API do Google Gemini no botão "API Key" no cabeçalho.');
  }

  const body = {
    systemInstruction: {
      parts: [{ text: buildSystemInstruction(wardrobe) }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: buildUserPrompt(inputs, previousTitle) }],
      },
    ],
    generationConfig: {
      temperature: previousTitle ? 0.85 : 0.65,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  };

  let lastError: Error | null = null;

  for (const model of MODELS_TO_TRY) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      key,
    )}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25_000);

    let resp: Response;
    try {
      resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      lastError =
        err instanceof DOMException && err.name === 'AbortError'
          ? new Error(`Tempo esgotado ao aguardar ${model}. Tente novamente.`)
          : err instanceof Error
            ? err
            : new Error('Erro de rede ao conectar à API do Gemini.');
      continue;
    } finally {
      clearTimeout(timeoutId);
    }

    if (!resp.ok) {
      let detail = `HTTP ${resp.status}`;
      try {
        const errJson = await resp.json();
        if (errJson?.error?.message) detail = `${resp.status}: ${errJson.error.message}`;
      } catch {
        // ignore parse errors
      }
      lastError = new Error(detail);
      if (resp.status === 404 || resp.status === 503 || resp.status === 429 || resp.status === 400) {
        continue;
      }
      throw lastError;
    }

    const data = await resp.json();
    const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!rawText) {
      throw new Error('A API retornou uma resposta vazia. Tente novamente.');
    }

    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned) as OutfitResult;

    const rawLayer = (parsed.pecas?.sobreposicao || '').trim();
    const cleanedLayer =
      inputs.terceiraPeca === 'sem' || /^(nenhuma|não precisa|nao precisa|n\/a|-)$/i.test(rawLayer)
        ? ''
        : rawLayer;

    return {
      titulo: parsed.titulo || 'Look Editorial',
      conceito: parsed.conceito || '',
      paleta: (parsed.paleta || []).slice(0, 4).map((c) => ({
        nome: c.nome || 'Cor',
        hex: normalizeHex(c.hex),
      })),
      pecas: {
        parteDeCima: parsed.pecas?.parteDeCima || '',
        sobreposicao: cleanedLayer,
        parteDeBaixo: parsed.pecas?.parteDeBaixo || '',
        calcado: parsed.pecas?.calcado || '',
        acessorios: Array.isArray(parsed.pecas?.acessorios) ? parsed.pecas.acessorios : [],
      },
      dicasDeStyling: Array.isArray(parsed.dicasDeStyling) ? parsed.dicasDeStyling : [],
    };
  }

  throw lastError ?? new Error('Não foi possível conectar à API do Gemini.');
}

export function formatOutfitAsText(entry: SavedOutfit): string {
  const { inputs, outfit } = entry;
  const ocasioes =
    inputs.ocasiao2 && inputs.ocasiao2 !== 'Nenhuma'
      ? `${inputs.ocasiao1} → ${inputs.ocasiao2}`
      : inputs.ocasiao1;

  const lines = [
    `CHARFIT — ${outfit.titulo}`,
    `Inspiração: ${inputs.personagem} | Estilo: ${inputs.estilo} | Ocasião: ${ocasioes}`,
    '',
    outfit.conceito,
    '',
    `Paleta: ${outfit.paleta.map((c) => `${c.nome} (${c.hex})`).join(', ')}`,
    '',
    'PEÇAS:',
    `• Parte de cima: ${outfit.pecas.parteDeCima}`,
  ];

  if (outfit.pecas.sobreposicao.trim()) {
    lines.push(`• Sobreposição: ${outfit.pecas.sobreposicao}`);
  }
  lines.push(`• Parte de baixo: ${outfit.pecas.parteDeBaixo}`);
  lines.push(`• Calçado: ${outfit.pecas.calcado}`);
  if (outfit.pecas.acessorios.length > 0) {
    lines.push(`• Acessórios: ${outfit.pecas.acessorios.join(', ')}`);
  }

  if (outfit.dicasDeStyling.length > 0) {
    lines.push('', 'DICAS DE STYLING:');
    outfit.dicasDeStyling.forEach((dica, idx) => {
      lines.push(`${idx + 1}. ${dica}`);
    });
  }

  return lines.join('\n');
}
