import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  user: null as null | { id: string; email: string; isAdmin: boolean },
  update: vi.fn(),
  hasDb: true,
}));

vi.mock("@/lib/supabase/admin", () => ({
  getUserFromRequest: async () => state.user,
  getAdminClient: () =>
    state.hasDb
      ? {
          from: () => ({
            update: (values: unknown) => {
              state.update(values);
              return { eq: async () => ({ error: null }) };
            },
            select: () => ({ eq: () => ({ single: async () => ({ data: null }) }) }),
          }),
        }
      : null,
}));

import { POST as statusPOST } from "@/app/api/feedback/status/route";

const ID = "3f2b8c1e-5a47-4d1b-9a64-0c1d2e3f4a5b";
let n = 0;
const send = (body: unknown) =>
  statusPOST(
    new Request("http://localhost/api/feedback/status", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.9.0.${++n}` },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  state.user = null;
  state.hasDb = true;
  state.update.mockClear();
});

describe("POST /api/feedback/status — autorização", () => {
  it("usuário comum recebe 403 e nada é gravado", async () => {
    state.user = { id: "u1", email: "jogador@exemplo.com", isAdmin: false };
    const res = await send({ feedbackId: ID, status: "resolvido" });
    expect(res.status).toBe(403);
    expect(state.update).not.toHaveBeenCalled();
  });

  it("admin sem banco configurado recebe 503", async () => {
    state.user = { id: "u2", email: "admin@exemplo.com", isAdmin: true };
    state.hasDb = false;
    expect((await send({ feedbackId: ID, status: "resolvido" })).status).toBe(503);
  });

  it("admin com corpo inválido recebe 400 e nada é gravado", async () => {
    state.user = { id: "u2", email: "admin@exemplo.com", isAdmin: true };
    expect((await send({ feedbackId: "x", status: "resolvido" })).status).toBe(400);
    expect((await send({ feedbackId: ID, status: "inventado" })).status).toBe(400);
    expect(state.update).not.toHaveBeenCalled();
  });

  it("admin com corpo válido atualiza o status", async () => {
    state.user = { id: "u2", email: "admin@exemplo.com", isAdmin: true };
    const res = await send({ feedbackId: ID, status: "em_analise" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, status: "em_analise" });
    expect(state.update).toHaveBeenCalledWith({ status: "em_analise" });
  });
});
