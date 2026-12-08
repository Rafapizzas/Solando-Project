import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * validate.ts — validação de entrada das rotas de API com Zod.
 *
 * Princípios:
 * - Todo corpo de requisição passa por um esquema antes de ser usado.
 * - Textos longos são TRUNCADOS (não rejeitados), para não quebrar clientes
 *   antigos; o limite protege o prompt da IA e o banco.
 * - Campos opcionais com valor inválido viram `null`/vazio, como antes.
 */

/** String truncada em `max` caracteres. */
export const clamped = (max: number, message = "Texto inválido.") =>
  z.string({ required_error: message, invalid_type_error: message }).transform((s) => s.slice(0, max));

/** String sem espaços nas pontas e truncada em `max` caracteres. */
export const trimmed = (max: number, message = "Texto inválido.") =>
  z
    .string({ required_error: message, invalid_type_error: message })
    .transform((s) => s.trim().slice(0, max));

/** Texto opcional: qualquer valor que não seja string vira `null`. */
export const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.slice(0, max) : null), z.string().nullable());

/** E-mail opcional (checagem mínima): valor sem "@" ou não-string vira `null`. */
export const optionalEmail = z.preprocess(
  (v) => (typeof v === "string" && v.includes("@") ? v.trim().slice(0, 200) : null),
  z.string().nullable(),
);

/** Número inteiro opcional entre `min` e `max`; fora disso vira `null`. */
export const optionalIntInRange = (min: number, max: number) =>
  z.preprocess(
    (v) => (typeof v === "number" && v >= min && v <= max ? Math.round(v) : null),
    z.number().nullable(),
  );

export type ParseResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

/**
 * Lê o corpo JSON da requisição e valida contra `schema`.
 * Em caso de erro devolve uma resposta 400 pronta (`{ error }`).
 */
export async function parseJson<S extends z.ZodTypeAny>(
  request: Request,
  schema: S,
): Promise<ParseResult<z.output<S>>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: NextResponse.json({ error: "Corpo inválido." }, { status: 400 }) };
  }
  const parsed = schema.safeParse(raw);
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, response: NextResponse.json({ error: "Corpo inválido." }, { status: 400 }) };
  }
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message || "Dados inválidos.";
    return { ok: false, response: NextResponse.json({ error: message }, { status: 400 }) };
  }
  return { ok: true, data: parsed.data };
}
