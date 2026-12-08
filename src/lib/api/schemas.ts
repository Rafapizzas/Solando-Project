import { z } from "zod";
import { clamped, optionalEmail, optionalIntInRange, optionalText, trimmed } from "./validate";

/**
 * schemas.ts — esquemas Zod de TODAS as rotas de API (fonte única de verdade).
 *
 * Ficam fora dos arquivos `route.ts` porque o Next.js só permite exportar
 * handlers HTTP e configuração de rota a partir deles.
 */

const UUID = "Identificador inválido.";

// ---------- IA ----------

export const IA_TOOLS = ["personagem", "mestre", "nome", "explicar"] as const;
export type IaTool = (typeof IA_TOOLS)[number];

export const iaBodySchema = z.object({
  tool: z.enum(IA_TOOLS, { errorMap: () => ({ message: "Ferramenta desconhecida." }) }),
  payload: z.record(z.unknown()).catch({}),
});

/** Payloads por ferramenta: valores inválidos caem no padrão em vez de falhar. */
export const iaPayloadSchemas = {
  personagem: z.object({
    concept: clamped(600).catch(""),
    kind: z.enum(["pc", "npc"]).catch("pc"),
    level: z.unknown().transform((v) => Math.max(0, Math.min(20, Number(v) || 0))),
  }),
  mestre: z.object({
    mode: z.enum(["narrar", "npc", "cena"]).catch("cena"),
    context: clamped(800).catch(""),
  }),
  nome: z.object({
    race: clamped(120).catch(""),
    concept: clamped(300).catch(""),
  }),
  explicar: z.object({
    summary: clamped(3000).catch(""),
  }),
} as const;

export const oraculoBodySchema = z.object({
  summary: clamped(4000, "Resumo do personagem ausente."),
});

export const importCharacterBodySchema = z.object({
  text: clamped(12000, "Cole o texto da ficha."),
});

const chatMessageSchema = z.object({
  role: z.enum(["user", "model"]),
  text: clamped(1000),
});
export type ChatMessage = z.output<typeof chatMessageSchema>;

export const consultorBodySchema = z.object({
  question: clamped(1000, "Pergunta ausente."),
  /** Mantém só mensagens válidas e as 6 mais recentes. */
  history: z.unknown().transform((v): ChatMessage[] => {
    if (!Array.isArray(v)) return [];
    return v
      .flatMap((m) => {
        const r = chatMessageSchema.safeParse(m);
        return r.success ? [r.data] : [];
      })
      .slice(-6);
  }),
});

export const skillAnalyzeBodySchema = z.object({
  name: clamped(200).catch(""),
  description: clamped(1500, "Descrição da skill ausente."),
  cost: z.preprocess((v) => (typeof v === "number" && Number.isFinite(v) ? v : undefined), z.number().optional()),
});

// ---------- Feedback ----------

export const FEEDBACK_CATEGORIES = ["bug", "sugestao", "opiniao", "outro"] as const;
export const FEEDBACK_STATUSES = ["aberto", "em_analise", "resolvido", "fechado"] as const;

export const feedbackBodySchema = z.object({
  category: z.enum(FEEDBACK_CATEGORIES, { errorMap: () => ({ message: "Categoria inválida." }) }),
  message: trimmed(4000, "Escreva uma mensagem."),
  rating: optionalIntInRange(1, 5),
  email: optionalEmail,
  page: optionalText(200),
  profileName: optionalText(120),
});

export const feedbackCommentBodySchema = z.object({
  feedbackId: z.string({ required_error: "Comentário vazio." }).uuid(UUID),
  body: trimmed(2000, "Comentário vazio.").pipe(z.string().min(1, "Comentário vazio.")),
});

export const feedbackStatusBodySchema = z.object({
  feedbackId: z.string({ required_error: "Dados inválidos." }).uuid(UUID),
  status: z.enum(FEEDBACK_STATUSES, { errorMap: () => ({ message: "Dados inválidos." }) }),
});

// ---------- Mesa ----------

export const mesaInviteBodySchema = z.object({
  tableId: z.string({ required_error: "Dados incompletos." }).uuid(UUID),
  tableName: z.preprocess((v) => (typeof v === "string" ? v.slice(0, 120) : "Mesa"), z.string()),
  code: z.string({ required_error: "Dados incompletos." }).min(1, "Dados incompletos.").max(40),
  email: z
    .string({ required_error: "Dados incompletos." })
    .trim()
    .max(200)
    .email("E-mail inválido."),
  /** Só aceita origens http(s); qualquer outra coisa vira vazio (link omitido). */
  origin: z.preprocess(
    (v) => (typeof v === "string" && /^https?:\/\//.test(v) ? v.slice(0, 200) : ""),
    z.string(),
  ),
});
