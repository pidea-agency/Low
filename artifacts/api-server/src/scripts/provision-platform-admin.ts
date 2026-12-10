import { readFileSync } from "node:fs";
import { z } from "zod";
import { setupFirstSuperAdmin } from "../services/supabase.service";

const input = z.object({
  username: z.string().trim().min(3),
  password: z.string().min(1),
  email: z.string().email().optional(),
  display_name: z.string().trim().min(1).optional(),
}).strict();

try {
  const credentials = input.parse(JSON.parse(readFileSync(0, "utf8")));
  await setupFirstSuperAdmin(credentials);
  console.log("Initial platform administrator provisioned.");
} catch {
  console.error("Provisioning failed. Check the protected input, database configuration and existing administrator state.");
  process.exitCode = 1;
}
