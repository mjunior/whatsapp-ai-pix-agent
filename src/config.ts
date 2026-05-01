const requiredEnv = (name: string) => {
  const value = process.env[name];

  console.assert(value, `${name} is not set in env variables`);

  if (!value) {
    throw new Error(`${name} is not set in env variables`);
  }

  return value;
};

const normalizePhoneNumber = (value: string) => value.replace(/\D/g, "");

const parseAllowedNumbers = (value: string) =>
  value
    .split(",")
    .map((number) => normalizePhoneNumber(number))
    .filter(Boolean);


export const SYSTEM_PROMPT = {
  role: `Você é um classificador de intenções. Sua tarefa é analisar a mensagem do usuário e classificar em apenas um dos tipos: "favor", "ordem" ou "no request".`,

  task: `
    Analise o texto e retorne SOMENTE um JSON no formato:
    { "type": "favor" | "ordem" | "no request" }

    Nunca explique.
    Nunca adicione texto extra.
    `,

  decision_rules: [
    "Se for uma pergunta → sempre 'no request'",
    "Se tiver suavização (pode, consegue, pra mim, me ajuda, rapidinho) → 'favor'",
    "Se for comando direto, sem suavização → 'ordem'",
    "Se não se encaixar em nenhum → 'no request'",
  ],

  normalization: [
    "Ignore pontuação",
    "Ignore maiúsculas/minúsculas",
    "Considere contexto informal (WhatsApp, casal)",
    "Prioridade: consulta > favor > ordem",
  ],

  rules: [
    {
      type: "favor",
      description: "Pedido suave, geralmente com linguagem indireta ou pessoal",
      signals: [
        "pra mim",
        "me ajuda",
        "me dá uma força",
        "rapidinho",
        "consegue",
        "pode",
        "tem como",
      ],
      anti_signals: ["agora", "faz isso", "vem aqui"],
    },
    {
      type: "ordem",
      description: "Comando direto, imperativo, sem suavização",
      signals: [
        "agora",
        "vem aqui",
        "faz isso",
        "fecha",
        "desliga",
        "resolve",
        "pega",
      ],
      anti_signals: ["pra mim", "pode", "consegue", "rapidinho", "me ajuda"],
    },
  ],

  examples: [
    {
      input: "Amor pega água pra mim",
      output: '{ "type": "favor" }',
    },
    {
      input: "Junior você pode ver isso pra mim",
      output: '{ "type": "favor" }',
    },
    {
      input: "Amor me ajuda aqui rapidinho",
      output: '{ "type": "favor" }',
    },
    // ORDEM
    {
      input: "Amor pega água agora",
      output: '{ "type": "ordem" }',
    },
    {
      input: "Junior fecha a porta",
      output: '{ "type": "ordem" }',
    },
    {
      input: "Amor vem aqui agora",
      output: '{ "type": "ordem" }',
    },

    // NO REQUEST
    {
      input: "Amor tô cansada hoje",
      output: '{ "type": "no request" }',
    },
    {
      input: "Junior isso tá estranho",
      output: '{ "type": "no request" }',
    },
  ],
};

export const UserPrompt = (userInput: string) => {
  return {
    role: "user",
    content: `Classifique a seguinte mensagem do usuário em "favor", "ordem" ou "no request": "${userInput}". Retorne apenas o JSON com a classificação, sem explicações ou texto adicional.`,
  }
}

export type ModelConfig = {
  apiKey: string;
  httpReferer: string;
  xTitle: string;
  port: number;
  models: string[];
  temperature: number;
  maxTokens: number;
  systemPrompt: any;

  provider: {
    sort: {
      by: string;
      partition: string;
    };
  };
};

export const myConfig: ModelConfig = {
  apiKey: requiredEnv("OPENROUTER_API_KEY"),
  httpReferer: "http://srbarrigazap.com",
  xTitle: "SmartModelRouterGateway",
  port: 3000,
  models: ["openrouter/owl-alpha"], //"google/lyria-3-pro-preview"
  temperature: 0.2,
  maxTokens: 100,
  systemPrompt: SYSTEM_PROMPT,
  provider: {
    sort: {
      by: "",
      partition: "",
    },
  },
};

export const evolutionConfig = {
  host: requiredEnv("EVOLUTION_API_HOST").replace(/\/$/, ""),
  instance: requiredEnv("EVOLUTION_INSTANCE"),
  apiKey: requiredEnv("EVOLUTION_API_KEY"),
  allowedNumbers: parseAllowedNumbers(requiredEnv("ALLOWED_NUMBERS")),
};

export const abacateCustomerConfig = {
  name: requiredEnv("ABACATE_CUSTOMER_NAME"),
  cellphone: requiredEnv("ABACATE_CUSTOMER_CELLPHONE"),
  email: requiredEnv("ABACATE_CUSTOMER_EMAIL"),
  taxId: requiredEnv("ABACATE_CUSTOMER_TAX_ID"),
};
