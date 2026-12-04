import { FB_BLUE } from "../../styles/palette";

export const HEADER_HEIGHT = 56;

interface HomeHeaderProps {
  // Уже обрезанное имя или null. Обрезка выполняется в HomePage.
  username: string | null;
}

const headerStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  height: HEADER_HEIGHT,
  zIndex: 100,
  background: "#FFFFFF",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 16px",
  boxSizing: "border-box",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.1)",
};

export function HomeHeader({ username: _username }: HomeHeaderProps) {
  return (
    <header style={headerStyle} aria-label="Баннер">
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
        <span
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: FB_BLUE,
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          Записи Kafka
        </span>
      </div>
      <button
        type="button"
        aria-label="Профиль"
        title="Профиль — в разработке"
        style={{
          flexShrink: 0,
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: FB_BLUE,
          color: "#fff",
          fontWeight: 700,
          fontSize: 16,
          cursor: "pointer",
          border: "none",
        }}
      >
        АИ
      </button>
    </header>
  );
}
