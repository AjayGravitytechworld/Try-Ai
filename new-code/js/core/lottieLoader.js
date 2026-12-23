import lottie from 'lottie-web';

const cache = new Map();

function fetchLottie(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(path)
        .then((r) => {
          if (!r.ok) throw new Error(`Failed to load ${path}`);
          return r.json();
        })
        .catch(() => null)
    );
  }
  return cache.get(path);
}

export async function mountLottie(container, { path, frame = null, loop = false, autoplay = false } = {}) {
  if (!container) return null;
  const data = await fetchLottie(path);
  if (!data || !container.isConnected) return null;

  container.innerHTML = '';
  const anim = lottie.loadAnimation({
    container,
    renderer: 'svg',
    loop,
    autoplay,
    animationData: structuredClone(data),
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid meet',
    },
  });

  if (frame !== null) {
    anim.goToAndStop(frame, true);
  }

  return anim;
}
