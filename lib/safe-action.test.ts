import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const mocks = vi.hoisted(() => ({ getSession: vi.fn(), error: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getSession: mocks.getSession }));
vi.mock("@/lib/logger", () => ({ logger: { error: mocks.error } }));
import { authedAction, publicAction } from "./safe-action";

describe("safe actions", () => {
  beforeEach(() => vi.clearAllMocks());
  it("returns generic errors and logs unexpected failures", async () => {
    const action = publicAction.action(async () => {
      throw new Error("secret detail");
    });
    expect((await action())?.serverError).toBe("Something went wrong");
    expect(mocks.error).toHaveBeenCalledOnce();
  });
  it("rejects missing sessions", async () => {
    mocks.getSession.mockResolvedValue(null);
    const action = authedAction.action(async () => "unreachable");
    expect((await action())?.serverError).toBe("Authentication required");
    expect(mocks.error).not.toHaveBeenCalled();
  });
  it("passes the user to authenticated actions", async () => {
    mocks.getSession.mockResolvedValue({ user: { id: "user-1" } });
    const action = authedAction.action(async ({ ctx }) => ({
      ok: true,
      data: ctx.user.id,
    }));
    expect((await action())?.data).toEqual({ ok: true, data: "user-1" });
  });
  it("returns validation errors without executing the action", async () => {
    const run = vi.fn();
    const action = publicAction
      .inputSchema(z.object({ name: z.string() }))
      .action(run);
    expect(
      (await action({ name: 42 } as unknown as { name: string }))
        ?.validationErrors,
    ).toBeDefined();
    expect(run).not.toHaveBeenCalled();
  });
});
