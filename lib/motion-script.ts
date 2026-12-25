export const MOTION_KEY = "motion";

/** Runs before paint so CSS motion never starts on a page opened while paused. */
export const motionScript = `try{if(sessionStorage.getItem("${MOTION_KEY}")==="paused")document.documentElement.dataset.motion="paused"}catch{}`;
