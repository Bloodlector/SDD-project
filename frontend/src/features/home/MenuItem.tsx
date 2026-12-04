import { useState } from "react";
import { FB_BLUE, FB_TEXT } from "../../styles/palette";

interface MenuItemProps {
  label: string;
  active?: boolean;
}

export function MenuItem({ label, active }: MenuItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  let background: string;
  if (active) {
    background = "#E8F0FE";
  } else if (isHovered) {
    background = "#F2F3F5";
  } else {
    background = "transparent";
  }

  return (
    <button
      type="button"
      style={{
        width: "100%",
        minHeight: 40,
        padding: "10px 12px",
        marginBottom: 4,
        borderRadius: 6,
        border: "none",
        background,
        color: active ? FB_BLUE : FB_TEXT,
        fontSize: 15,
        fontWeight: active ? 600 : 500,
        textAlign: "left",
        cursor: "pointer",
      }}
      onMouseEnter={() => { setIsHovered(true); }}
      onMouseLeave={() => { setIsHovered(false); }}
    >
      {label}
    </button>
  );
}
