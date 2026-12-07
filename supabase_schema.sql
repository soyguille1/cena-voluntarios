-- Cena de Voluntarios: esquema de la base de datos
-- Ejecutar completo en el SQL Editor de Supabase.

-- Participantes del sorteo
CREATE TABLE IF NOT EXISTS participants (
  id SERIAL PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT '+595',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_winner BOOLEAN DEFAULT FALSE
);

-- Ganadores
CREATE TABLE IF NOT EXISTS winners (
  id SERIAL PRIMARY KEY,
  participant_id INTEGER REFERENCES participants(id),
  phone TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT '+595',
  drawn_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security activado y SIN políticas: la clave anon (pública) no puede
-- leer ni escribir nada. La app accede solo desde el servidor (API routes) con la
-- clave service_role, que no pasa por RLS y nunca se envía al navegador.
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE winners ENABLE ROW LEVEL SECURITY;
