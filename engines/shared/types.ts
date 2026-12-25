export interface EngineOptions {
  /** Start with every loop stopped. The scene still draws one complete frame. */
  paused?: boolean;
  /** Never animate: each scene shows its final still state. */
  reducedMotion?: boolean;
}

export interface Engine<Scene = never> {
  setScene(scene: Scene): void;
  pause(): void;
  resume(): void;
  /** Removes every listener, observer and animation frame. */
  destroy(): void;
}

export interface StirrableEngine<Scene = never> extends Engine<Scene> {
  /** A short gust in the background current. */
  stir(amount: number): void;
  /** The label for the cursor ring at a viewport point, or null to hide the ring. */
  locate(x: number, y: number): string | null;
}
