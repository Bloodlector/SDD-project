import { useState } from "react";
import type { CSSProperties } from "react";
import { FB_BLUE } from "../../styles/palette";

interface MessageCardProps {
  id: string;
  name: string;
  description: string;
  timestamp?: string;
}

export function MessageCard({ id, name, description, timestamp }: MessageCardProps) {
  const [expanded, setExpanded] = useState(false);

  const cardStyle: CSSProperties = {
    padding: 12,
    borderRadius: 6,
    background: "#FFFFFF",
    border: "1px solid #e0e0e0",
    marginBottom: 8,
  };

  const numberStyle: CSSProperties = {
    color: "#999",
    fontSize: 12,
    marginBottom: 4,
  };

  const labelStyle: CSSProperties = {
    color: "#65676B",
    fontSize: 12,
    marginBottom: 2,
  };

  const valueStyle: CSSProperties = {
    color: "#1a1a1a",
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 8,
    overflowWrap: "break-word",
  };

  const smallValueStyle: CSSProperties = {
    color: "#1a1a1a",
    fontSize: 13,
    marginBottom: 8,
  };

  const descValueStyle: CSSProperties = {
    color: "#1a1a1a",
    fontSize: 13,
    marginBottom: 8,
    overflowWrap: "break-word",
    ...(expanded
      ? {}
      : {
          display: "-webkit-box",
          WebkitLineClamp: 3,
          overflow: "hidden",
        }),
  };

  const showMoreStyle: CSSProperties = {
    color: FB_BLUE,
    fontSize: 13,
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    textDecoration: "underline",
  };

  return (
    <div style={cardStyle}>
      <div style={numberStyle}>Номер {id}</div>
      <div style={labelStyle}>Название</div>
      <div style={valueStyle}>{name}</div>
      <div style={labelStyle}>Описание</div>
      <div style={descValueStyle}>{description || "Не указано"}</div>
      {timestamp && (
        <>
          <div style={labelStyle}>Дата</div>
          <div style={smallValueStyle}>{new Date(timestamp).toLocaleString("ru-RU")}</div>
        </>
      )}
      {!expanded && description && description.length > 100 && (
        <button
          onClick={() => {
            setExpanded(true);
          }}
          style={showMoreStyle}
        >
          Показать полностью
        </button>
      )}
    </div>
  );
}
