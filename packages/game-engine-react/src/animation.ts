/**
 * Shared animation utilities for React-rendered games.
 * Provides helpers for common game animations using CSS and requestAnimationFrame.
 */

/**
 * Configuration for a spring animation.
 */
export interface SpringConfig {
  damping?: number;
  mass?: number;
  stiffness?: number;
}

const DEFAULT_SPRING: Required<SpringConfig> = {
  damping: 26,
  mass: 1,
  stiffness: 170,
};

/**
 * Compute spring physics for a single frame.
 * Returns the new position and velocity.
 */
export function springStep(
  current: number,
  target: number,
  velocity: number,
  dt: number,
  config?: SpringConfig
): { position: number; velocity: number } {
  const { damping, mass, stiffness } = {
    ...DEFAULT_SPRING,
    ...config,
  };
  const springForce = -stiffness * (current - target);
  const dampingForce = -damping * velocity;
  const acceleration = (springForce + dampingForce) / mass;
  const newVelocity = velocity + acceleration * dt;
  const newPosition = current + newVelocity * dt;
  return { position: newPosition, velocity: newVelocity };
}

/**
 * Animate a value using spring physics via requestAnimationFrame.
 * Returns a cancel function.
 */
export function animateSpring(
  from: number,
  to: number,
  onUpdate: (value: number) => void,
  onComplete?: () => void,
  config?: SpringConfig
): () => void {
  let position = from;
  let velocity = 0;
  let prevTime: number | null = null;
  let frameId: number;
  let cancelled = false;

  const threshold = 0.01;
  const velocityThreshold = 0.01;

  function tick(time: number) {
    if (cancelled) {
      return;
    }
    if (prevTime === null) {
      prevTime = time;
      frameId = requestAnimationFrame(tick);
      return;
    }

    const dt = Math.min((time - prevTime) / 1000, 0.064);
    prevTime = time;

    const result = springStep(position, to, velocity, dt, config);
    position = result.position;
    velocity = result.velocity;

    onUpdate(position);

    if (
      Math.abs(position - to) < threshold &&
      Math.abs(velocity) < velocityThreshold
    ) {
      onUpdate(to);
      onComplete?.();
      return;
    }

    frameId = requestAnimationFrame(tick);
  }

  frameId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(frameId);
  };
}

/**
 * Easing functions for CSS transition and requestAnimationFrame animations.
 */
export const easings = {
  easeInCubic: "cubic-bezier(0.32, 0, 0.67, 0)",
  easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
  easeInOutCubic: "cubic-bezier(0.65, 0, 0.35, 1)",
  easeOut: "cubic-bezier(0, 0, 0.58, 1)",
  easeOutBack: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  easeOutCubic: "cubic-bezier(0.33, 1, 0.68, 1)",
} as const;

/**
 * Linearly interpolate between two values.
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Clamp a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Map a value from one range to another.
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return lerp(outMin, outMax, clamp((value - inMin) / (inMax - inMin), 0, 1));
}
