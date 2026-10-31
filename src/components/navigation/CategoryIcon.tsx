import { getCategoryConfig } from "../../content/categories";
import type { CategoryId } from "../../content/types";

export default function CategoryIcon({ category }: { category: CategoryId }) {
  const { color, icon } = getCategoryConfig(category);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon === "gamepad" && (
        <>
          <path d="M6.5 8h11a4 4 0 0 1 3.9 4.9l-1 4a2 2 0 0 1-3.3 1l-2.4-2H9.3l-2.4 2a2 2 0 0 1-3.3-1l-1-4A4 4 0 0 1 6.5 8Z" />
          <path d="M7 11v4m-2-2h4m8-1h.01M18 14h.01" />
        </>
      )}
      {icon === "screen" && (
        <>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="m8 22 4-4 4 4M12 18v4" />
        </>
      )}
      {icon === "spark" && (
        <>
          <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
          <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
        </>
      )}
      {icon === "film" && (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4" />
        </>
      )}
      {icon === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
        </>
      )}
    </svg>
  );
}
