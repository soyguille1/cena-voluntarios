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
  round INTEGER NOT NULL DEFAULT 1,
  drawn_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security activado y SIN políticas: la clave anon (pública) no puede
-- leer ni escribir nada. La app accede solo desde el servidor (API routes) con la
-- clave service_role, que no pasa por RLS y nunca se envía al navegador.
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE winners ENABLE ROW LEVEL SECURITY;

-- Ronda actual del sorteo (una sola fila).
CREATE TABLE IF NOT EXISTS draw_state (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  current_round INTEGER NOT NULL DEFAULT 1
);
INSERT INTO draw_state (id, current_round) VALUES (1, 1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE draw_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON draw_state FROM anon, authenticated;
GRANT SELECT, UPDATE ON draw_state TO service_role;

-- Reiniciar el sorteo: todos vuelven a participar y empieza la ronda siguiente.
--    Se ejecuta en una sola transacción y se niega si todavía quedan participantes sin sortear.
CREATE OR REPLACE FUNCTION reset_draw() RETURNS INTEGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  new_round INTEGER;
BEGIN
  PERFORM 1 FROM draw_state WHERE id = 1 FOR UPDATE;

  IF EXISTS (SELECT 1 FROM participants WHERE is_winner = false) THEN
    RAISE EXCEPTION 'Todavía quedan participantes por sortear.';
  END IF;

  UPDATE participants SET is_winner = false WHERE is_winner = true;
  UPDATE draw_state SET current_round = current_round + 1 WHERE id = 1
    RETURNING current_round INTO new_round;

  RETURN new_round;
END;
$$;

-- Solo el servidor (clave secret / service_role) puede reiniciar.
REVOKE ALL ON FUNCTION reset_draw() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION reset_draw() TO service_role;
