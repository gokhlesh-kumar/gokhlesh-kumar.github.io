// A plain mutable singleton (not React state) so keyboard listeners, the
// mobile D-pad buttons, and the useFrame render loop can all read/write it
// every frame without triggering React re-renders.
export const movementState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

// Click/tap-to-move target, set by clicking the ground. Keyboard input always
// takes priority and clears it (see handleKeyDown below).
export const moveTarget = { active: false, x: 0, z: 0 };

export function setMoveTarget(x: number, z: number) {
  moveTarget.active = true;
  moveTarget.x = x;
  moveTarget.z = z;
}

export function clearMoveTarget() {
  moveTarget.active = false;
}

export function useKeyboardControlsSetup() {
  // Attaches once; see useEffect call site in TownScene.
}

const KEY_MAP: Record<string, keyof typeof movementState> = {
  w: "forward",
  arrowup: "forward",
  s: "backward",
  arrowdown: "backward",
  a: "left",
  arrowleft: "left",
  d: "right",
  arrowright: "right",
};

export function bindKeyboardControls(onAction: () => void) {
  const handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key in KEY_MAP) {
      movementState[KEY_MAP[key]] = true;
      moveTarget.active = false;
    }
    if (key === "e") {
      onAction();
    }
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key in KEY_MAP) {
      movementState[KEY_MAP[key]] = false;
    }
  };
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  return () => {
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
  };
}
