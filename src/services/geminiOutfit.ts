import type { OutfitInputs, OutfitResult, SavedOutfit } from '../types/outfit';

const SYSTEM_INSTRUCTION = `Você é um personal stylist especialista em moda masculina contemporânea e cultura pop (animes, games, cinema e séries).
Sua missão é traduzir a paleta de cores, silhueta, texturas, proporções e energia de um personagem fictício em um outfit 100% REAL, atual, coeso e usável no dia a dia.

REGRAS ESTRITAS:
1. NUNCA sugira fantasias, peças de cosplay, armas, adereços teatrais ou roupas caricatas. Foque exclusivamente em peças reais fáceis de encontrar em lojas de moda masculina.
2. PRIORIDADE DO ESTILO: O Estilo selecionado tem prioridade absoluta sobre formalidades genéricas da ocasião.
3. PROIBIÇÃO PARA WORKWEAR, STREETWEAR E COUNTRY/WESTERN: Se o estilo selecionado for Workwear, Streetwear ou Country/Western, é terminantemente PROIBIDO recomendar calça de alfaiataria, blazer, gravata ou sapato social. Substitua obrigatoriamente por calça de sarja, chino, jeans reto escuro ou cargo limpa, com calçados coerentes ao estilo (tênis urbanos/retrô, botas workwear, chelsea ou western).
4. AMBIENTE UNIVERSITÁRIO: Trate ocasiões como "faculdade", "universidade" ou "reunião universitária" como ambiente jovem e casual-alinhado, NUNCA corporativo ou executivo.
5. Se houver uma Ocasião 2 (diferente de "Nenhuma"), o outfit DEVE transitar de forma inteligente entre as duas ocasiões (por exemplo, usando uma sobreposição fácil de tirar/colocar ou ajuste simples de styling).
6. Responda em português do Brasil, de forma elegante, direta e prática.
7. Os códigos hex da paleta devem ser válidos (#RRGGBB) e refletir fielmente as cores reais das peças sugeridas.`;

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
      `RESTRIÇÃO OBRIGATÓRIA (${inputs.estilo}): NÃO use calça de alfaiataria, blazer, gravata ou sapato social. Use apenas calça de sarja, chino, jeans reto escuro ou cargo limpa.`,
    );
  }

  lines.push(
    '',
    'Gere um outfit completo e real seguindo o JSON schema:',
    '- titulo: nome criativo e editorial para o look',
    '- conceito: explicação curta (2 linhas) de como a essência, silhueta e paleta do personagem foram traduzidas',
    '- paleta: 3 a 4 cores reais com nome e código hex (#RRGGBB)',
    '- pecas: parteDeCima, sobreposicao (string vazia "" se não precisar), parteDeBaixo, calcado e acessorios (2 a 4 itens)',
    '- dicasDeStyling: 2 a 3 dicas práticas de caimento, dobra, proporção ou transição entre ocasiões',
  );

  if (previousTitle) {
    lines.push(
      '',
      `IMPORTANTE: Gere uma VARIAÇÃO diferente do look anterior ("${previousTitle}"), propondo outra combinação de peças, modelagens ou sobreposição mantendo a essência do personagem.`,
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
  previousTitle?: string,
): Promise<OutfitResult> {
  const key = apiKey.trim();
  if (!key) {
    throw new Error('Insira sua chave da API do Google Gemini no botão "API Key" no cabeçalho.');
  }

  const body = {
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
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

    return {
      titulo: parsed.titulo || 'Look Editorial',
      conceito: parsed.conceito || '',
      paleta: (parsed.paleta || []).slice(0, 4).map((c) => ({
        nome: c.nome || 'Cor',
        hex: normalizeHex(c.hex),
      })),
      pecas: {
        parteDeCima: parsed.pecas?.parteDeCima || '',
        sobreposicao: parsed.pecas?.sobreposicao || '',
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
