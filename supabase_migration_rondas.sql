-- Migración: rondas de sorteo
-- Ejecutar UNA vez en el SQL Editor de Supabase, en la base que ya está en uso.
-- Se puede volver a ejecutar sin romper nada.

-- 1. Cada ganador guarda en qué ronda salió. Los ganadores que ya existen quedan en la ronda 1.
ALTER TABLE winners ADD COLUMN IF NOT EXISTS round INTEGER NOT NULL DEFAULT 1;

-- 2. Ronda actual del sorteo (una sola fila).
CREATE TABLE IF NOT EXISTS draw_state (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  current_round INTEGER NOT NULL DEFAULT 1
);
INSERT INTO draw_state (id, current_round) VALUES (1, 1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE draw_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON draw_state FROM anon, authenticated;
GRANT SELECT, UPDATE ON draw_state TO service_role;

-- 3. Reiniciar el sorteo: todos vuelven a participar y empieza la ronda siguiente.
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
