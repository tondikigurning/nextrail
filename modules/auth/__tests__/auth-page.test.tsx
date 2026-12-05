import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  redirect: vi.fn((): never => {
    throw new Error("redirect");
  }),
}));
vi.mock("../server", () => ({ getSession: mocks.getSession }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/env", () => ({ getServerEnv: () => ({}) }));
import { AuthPage } from "../components/auth-page";
import { AuthForm } from "../components/auth-form";

describe("auth page", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each(["sign-in", "sign-up"] as const)(
    "redirects an authenticated user from %s before rendering the form",
    async (mode) => {
      mocks.getSession.mockResolvedValue({ user: { id: "user" } });
      await expect(AuthPage({ mode })).rejects.toThrow("redirect");
      expect(mocks.redirect).toHaveBeenCalledWith("/dashboard");
    },
  );

  it.each(["sign-in", "sign-up"] as const)(
    "renders the %s form for a guest",
    async (mode) => {
      mocks.getSession.mockResolvedValue(null);
      const page = await AuthPage({ mode });
      expect(page.type).toBe(AuthForm);
      expect(page.props.mode).toBe(mode);
      expect(mocks.redirect).not.toHaveBeenCalled();
    },
  );
});
