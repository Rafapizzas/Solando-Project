import { NextResponse } from "next/server";
import { callGemini } from "@/lib/ai/gemini";
import { buildIaPrompt } from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/ai/rateLimit";
import { iaBodySchema } from "@/lib/api/schemas";
import { parseJson } from "@/lib/api/validate";

/**
 * /api/ia — rota unificada das ferramentas de IA do Solando (Google Gemini).
 *
 * Recebe `{ tool, payload }` e monta o prompt adequado (`lib/ai/prompts.ts`).
 * A chave fica só no servidor; sem chave (ou falha), devolve `{ fallback: true }`
 * e a UI degrada com elegância. Todo texto do usuário é limitado e o sistema
 * instrui a IA a ignorar tentativas de troca de papel (defesa contra prompt
 * injection).
 */

export async function POST(request: Request) {
  const rl = rateLimit(clientKey(request, "ia"));
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Muitas requisições. Aguarde um instante." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const parsed = await parseJson(request, iaBodySchema);
  if (!parsed.ok) return parsed.response;

  const prompt = buildIaPrompt(parsed.data.tool, parsed.data.payload);
  if (!prompt) {
    return NextResponse.json({ error: "Parâmetros insuficientes." }, { status: 400 });
  }

  const result = await callGemini({
    system: prompt.system,
    contents: prompt.contents,
    temperature: prompt.temperature,
    maxOutputTokens: prompt.max,
  });

  if (result.ok) return NextResponse.json({ text: result.text });
  return NextResponse.json({ fallback: true, reason: result.reason });
}
