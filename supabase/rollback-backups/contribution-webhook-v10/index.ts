import { createClient } from "npm:@supabase/supabase-js@2";
import { createContributionWebhookHandler } from "./handler.ts";

Deno.serve(
  createContributionWebhookHandler({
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

