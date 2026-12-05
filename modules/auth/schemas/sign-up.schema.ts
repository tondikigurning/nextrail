import { z } from "zod";
import { signInSchema } from "./sign-in.schema";
export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(1, "Name is required").max(100),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});
export type SignUpInput = z.infer<typeof signUpSchema>;
