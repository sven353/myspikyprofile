// 101 Different Minds: interest endpoint. Logic lives in netlify/community-lib/lib.mjs. Inactive while COMMUNITY_MODE is DRAFT (the default).
import { createHandlers } from "../community-lib/lib.mjs";
import { createSupabaseStore } from "../community-lib/supabase.mjs";
import { createStripe } from "../community-lib/stripe.mjs";

export default async (req) => createHandlers({ env: process.env, store: createSupabaseStore(process.env), stripe: createStripe(process.env) }).interest(req);
