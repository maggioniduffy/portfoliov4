"use client";
import { layerStore } from "@/lib/scene";
import { useStore } from "@/lib/store";

/** The five layers. Pointing at one lifts it in the stack; clicking keeps it lifted. */
export function Layers({ layers }: { layers: { name: string; text: string }[] }) {
  const { locked } = useStore(layerStore);
  const hover = (i: number) => () => layerStore.set({ ...layerStore.get(), hover: i });
  return (
    <ol className="layers" role="list">
      {layers.map(({ name, text }, i) => (
        <li key={name}>
          <button
            type="button"
            aria-pressed={locked === i}
            onPointerEnter={hover(i)}
            onPointerLeave={hover(-1)}
            onClick={() => layerStore.set({ hover: -1, locked: locked === i ? -1 : i })}
          >
            <b>{name}</b> <span>{text}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
