const pendingFences = new Set();

export const hasPendingGPU = () => pendingFences.size > 0;
export const hideCanvas = (canvas) => {
  canvas.style.visibility = 'hidden';
};
export const showCanvas = (canvas) => {
  canvas.style.removeProperty('visibility');
};

function waitFence(gl) {
  const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!sync) return Promise.resolve();
  const start = performance.now();
  return new Promise((resolve) => {
    const check = () => {
      if (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - start < 3000) {
        setTimeout(check, 16);
        return;
      }
      gl.deleteSync(sync);
      resolve();
    };
    check();
  });
}

export async function waitForGPUIdle(gl) {
  const p = waitFence(gl);
  pendingFences.add(p);
  p.then(() => pendingFences.delete(p));
  while (pendingFences.size) {
    await Promise.all([...pendingFences]);
  }
  showCanvas(gl.canvas);
}

export const yieldToMain = () => new Promise((r) => setTimeout(r, 0));
