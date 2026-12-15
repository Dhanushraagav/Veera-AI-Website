import { createClient } from "npm:@supabase/supabase-js@2";
import { createVerifyContributionHandler } from "./handler.ts";

Deno.serve(
  createVerifyContributionHandler({
    getEnv: (name) => Deno.env.get(name),
    createDbClient: (url, serviceKey) =>
      createClient(url, serviceKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }),
  })
);

