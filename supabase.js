
const SUPABASE_URL = "https://tbxqoagfqkkxcwooqbzl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3JLcEUz1ZpW_CXmV-8yCpA_xJ2QmOTC";

const { createClient } = supabase;

window.supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
