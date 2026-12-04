import { useState } from "react";
import type { CSSProperties } from "react";
import { FB_BLUE } from "../../styles/palette";
import { MessageCard } from "./MessageCard";
import { useMessagesFeed } from "./useMessagesFeed";

const panelStyle: CSSProperties = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
  background: "#FFFFFF",
  borderRadius: 8,
  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1)",
  overflow: "hidden",
};

const headerStyle: CSSProperties = {
  padding: "12px 16px",
  borderBottom: "1px solid #e0e0e0",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const titleStyle: CSSProperties = {
  margin: 0,
  fontSize: 16,
  fontWeight: 600,
  color: FB_BLUE,
};

const listStyle: CSSProperties = {
  flex: 1,
  overflow: "auto",
  padding: 8,
};

export function MessagesPanel() {
  const { messages, error, connected } = useMessagesFeed();
  const [showOnlyNew, setShowOnlyNew] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const displayedMessages = showOnlyNew ? messages.slice(-20) : messages;
  const newCount = messages.length > 20 ? messages.length - 20 : 0;

  const handleRetry = () => {
    setRetryCount((c) => c + 1);
  };

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <h3 style={titleStyle}>Сообщения топика</h3>
        <span
          style={{
            padding: "2px 8px",
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 500,
            background: connected ? "#e8f5e9" : "#fce4ec",
            color: connected ? "#2e7d32" : "#c62828",
          }}
        >
          {connected ? "● онлайн" : "● офлайн"}
        </span>
      </div>

      {/* Status banners */}
      {!connected && (
        <div
          style={{
            padding: 12,
            margin: 8,
            background: "#fff8e1",
            borderRadius: 6,
            fontSize: 13,
            color: "#795548",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span>Обновление приостановлено. Показаны последние полученные сообщения</span>
          <button
            onClick={handleRetry}
            key={retryCount}
            style={{
              padding: "6px 14px",
              fontSize: 13,
              color: "#795548",
              background: "#fff",
              border: "1px solid #795548",
              borderRadius: 4,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Повторить
          </button>
        </div>
      )}

      {connected && error && (
        <div
          style={{
            padding: 12,
            margin: 8,
            background: "#e8f5e9",
            borderRadius: 6,
            fontSize: 13,
            color: "#2e7d32",
          }}
        >
          Связь восстановлена, список обновляется
        </div>
      )}

      {/* New messages button */}
      {newCount > 0 && (
        <div style={{ padding: "4px 8px", display: "flex", justifyContent: "center" }}>
          <button
            onClick={() => {
              setShowOnlyNew(false);
            }}
            style={{
              padding: "6px 16px",
              fontSize: 13,
              fontWeight: 500,
              color: "#fff",
              background: FB_BLUE,
              border: "none",
              borderRadius: 16,
              cursor: "pointer",
            }}
          >
            Новые сообщения: {newCount} ↓
          </button>
        </div>
      )}

      {/* Message list */}
      <div style={listStyle}>
        {displayedMessages.length === 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "#999",
              fontSize: 14,
            }}
          >
            Ожидание сообщений...
          </div>
        ) : (
          [...displayedMessages].reverse().map((msg) => (
            <MessageCard
              key={msg.id}
              id={msg.id}
              name={msg.name}
              description={msg.description}
              timestamp={msg.timestamp}
            />
          ))
        )}
      </div>

      <div
        style={{
          padding: 8,
          borderTop: "1px solid #e0e0e0",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <button
          onClick={() => {
            setShowOnlyNew(!showOnlyNew);
          }}
          style={{
            padding: "4px 12px",
            fontSize: 12,
            color: FB_BLUE,
            background: "none",
            border: "1px solid #e0e0e0",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          {showOnlyNew ? "Показать все" : "Показать новые"}
        </button>
      </div>
    </div>
  );
}
