import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";
export { auth };
export { AuthPage } from "./components/auth-page";
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
