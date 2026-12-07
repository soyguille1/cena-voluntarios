"use client";

import { useState, useMemo, useRef, useEffect } from "react";

type Participant = {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
  is_winner: boolean;
};

const ITEM_HEIGHT = 40;
const OVERSCAN = 5;

function VirtualList({
  items,
  renderItem,
}: {
  items: Participant[];
  renderItem: (item: Participant, index: number) => React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 30 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const scrollTop = el.scrollTop;
      const height = el.clientHeight;
      const start = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN);
      const end = Math.min(items.length, Math.ceil((scrollTop + height) / ITEM_HEIGHT) + OVERSCAN);
      setVisibleRange({ start, end });
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [items.length]);

  const totalHeight = items.length * ITEM_HEIGHT;
  const visibleItems = items.slice(visibleRange.start, visibleRange.end);

  return (
    <div ref={containerRef} className="vida-roster">
      <div style={{ height: totalHeight, position: "relative" }}>
        {visibleItems.map((item, i) => (
          <div
            key={item.phone + item.id}
            style={{
              position: "absolute",
              top: (visibleRange.start + i) * ITEM_HEIGHT,
              left: 0,
              right: 0,
              height: ITEM_HEIGHT,
            }}
          >
            {renderItem(item, visibleRange.start + i)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function UserList({
  participants,
  loading,
  onRefresh,
}: {
  participants: Participant[];
  loading?: boolean;
  onRefresh?: () => void;
}) {
  const [filter, setFilter] = useState("");

  const filtered = useMemo(
    () =>
      participants.filter((u) =>
        `${u.first_name} ${u.last_name} ${u.email} ${u.phone}`.toLowerCase().includes(filter.toLowerCase())
      ),
    [participants, filter]
  );

  return (
    <div>
      <div className="flex items-baseline justify-between border-b border-vida-line pb-4 mb-4 flex-wrap gap-3">
        <div>
          <div className="font-poppins font-extrabold text-[50px] leading-none">{filtered.length}</div>
          <div className="text-[12px] text-vida-muted tracking-[1px] uppercase">Inscriptos totales</div>
        </div>
        {onRefresh && (
          <button className="vida-pill-btn" onClick={onRefresh}>
            Actualizar
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Buscar por nombre, email o teléfono..."
        className="vida-input mb-3"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      {loading ? (
        <p className="text-center text-vida-muted py-8">Cargando...</p>
      ) : filtered.length === 0 ? (
        <div className="text-vida-muted text-sm py-8 text-center">Sin resultados</div>
      ) : (
        <VirtualList
          items={filtered}
          renderItem={(u, i) => (
            <div className="flex items-center gap-2.5 py-2.5 px-1 border-b border-white/[0.06] text-sm h-[40px]">
              <span className="font-poppins font-bold text-vida-muted w-7 flex-shrink-0">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-semibold truncate">
                {u.first_name} {u.last_name}
              </span>
              <span className="text-vida-muted text-xs ml-auto text-right truncate">
                {u.email}
                {u.is_winner && (
                  <span className="ml-2 inline-block border border-vida-line text-vida-muted text-[10px] px-1.5 py-0.5 rounded-full">
                    GANADOR
                  </span>
                )}
              </span>
            </div>
          )}
        />
      )}
    </div>
  );
}
