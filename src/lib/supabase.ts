import { createClient } from "@supabase/supabase-js";

// Solo se usa desde el servidor (API routes). La clave service_role da acceso
// total a la base: nunca importar este archivo desde un componente del cliente
// ni ponerle el prefijo NEXT_PUBLIC_.
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const hasValidConfig = supabaseUrl && supabaseServiceKey;

if (!hasValidConfig && process.env.NODE_ENV === "development") {
  console.warn("[Supabase] Variables de entorno no configuradas. Configurá .env.local");
}

export const supabase = hasValidConfig
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : (new Proxy({} as any, {
      get(_target, prop: string) {
        if (prop === "from") {
          return () => {
            throw new Error(
              "Supabase no está configurado. Configurá SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en las variables de entorno."
            );
          };
        }
        return () => {
          throw new Error("Supabase no está configurado.");
        };
      },
    }) as ReturnType<typeof createClient>);
