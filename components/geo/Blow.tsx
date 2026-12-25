import type { CSSProperties } from "react";

/** A heading whose words the wind brings in. */
export function Blow({ children }: { children: string }) {
  return (
    <h2 className="blow">
      {children.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="w" style={{ "--i": i } as CSSProperties}>
            {w}
          </span>
        </span>
      ))}
    </h2>
  );
}
