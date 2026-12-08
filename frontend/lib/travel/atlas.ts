import { home, places } from "@/data/travel";
import { clamp, constrain, fit, maxScale, mix, projected, routeCurve, screen, worldNorth, worldSouth, worldScale,
  type Camera, type Frame, type Point } from "./geometry";
import { dotMask, loadLand, paintLand, paintRoutes, travelDuration, type Route } from "./paint";

export type Atlas = ReturnType<typeof mountAtlas>;
type Box = { x: number; y: number; w: number; h: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const coordinates = places.map(projected);
const origin = places.indexOf(home);
const waveDuration = 3000;
const waveInterval = waveDuration + 2500;

export function mountAtlas(root: HTMLElement, interactive: boolean, onError: () => void, onCoordinates?: (latitude: number, longitude: number) => void, onWave?: () => void, onReady?: () => void) {
  const [base, overlay] = root.querySelectorAll("canvas");
  const landCtx = base.getContext("2d")!, routeCtx = overlay.getContext("2d")!;
  const mask = dotMask(landCtx);
  const waveCanvas = interactive ? document.createElement("canvas") : null;
  const waveCtx = waveCanvas?.getContext("2d");
  const focusArea = root.querySelector<HTMLElement>(".atlas-focus-area")!;
  const nodes = [...root.querySelectorAll<HTMLElement>("[data-place]")];
  const labels = nodes.map(node => node.querySelector<HTMLElement>(".atlas-label")!);
  let widths = labels.map(label => label.offsetWidth);
  let land: Awaited<ReturnType<typeof loadLand>> = [];
  let frame: Frame = { left: 0, top: 0, width: 1, height: 1 };
  let width = 0, height = 0, dpr = 1;
  let viewportOrigin: Point = { x: 0, y: 0 };
  let camera: Camera = { x: 0, y: 0, scale: 1 };
  let flight: { start: number; from: Camera; to: Camera; duration: number } | undefined;
  let selected: string | null = null, hover: string | null = null;
  let points: Point[] = [], routes: Route[] = [];
  let dirty = true, labelDirty = true, raf = 0, lastTime = 0, elapsed = 0;
  let lastWave = -1;
  let visible = false, disposed = false, landReady = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let light = document.documentElement.dataset.theme === "light";
  const abort = new AbortController();
  const options = { signal: abort.signal };

  function framing(): Camera {
    const index = places.findIndex(p => p.id === selected);
    if (index < 0) return fit(coordinates, frame, interactive ? "overview" : "preview");
    return fit([coordinates[origin], coordinates[index]], frame, "detail");
  }
  function schedule() {
    if (!disposed && !raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function labelsLayout() {
    const rank = (i: number) => places[i].id === hover ? 5 : places[i].id === selected ? 4 :
      i === origin ? 3 : places[i].roles.includes("current") ? 2 : 1;
    const order = places.map((_, i) => i).sort((a, b) => rank(b) - rank(a));
    const occupied: Box[] = points.map(p => ({ x: p.x - 5, y: p.y - 5, w: 10, h: 10 }));
    const centers: Point[] = [];
    for (const i of order) {
      const p = points[i], place = places[i], w = widths[i];
      const outside = p.x < 0 || p.x > width || p.y < 0 || p.y > height;
      nodes[i].hidden = outside;
      if (outside) continue;
      const crowded = centers.some(center => Math.hypot(center.x - p.x, center.y - p.y) < 13);
      nodes[i].classList.toggle("atlas-clustered", crowded && rank(i) < 4 && i !== origin);
      centers.push(p);
      const offsets = [place.labelOffset || { x: 13, y: -5 }, { x: 13, y: 13 }, { x: -13, y: -7 },
        { x: -13, y: 14 }, { x: 4, y: -21 }];
      let show = false;
      for (const offset of offsets) {
        if (crowded && rank(i) <= 1) break;
        const dx = offset.x >= 0 ? offset.x : offset.x - w;
        const box = { x: p.x + dx - 2, y: p.y + offset.y - 9, w: w + 5, h: 18 };
        if (box.x < 2 || box.x + box.w > width - 2 || box.y < 2 || box.y + box.h > height - 2 || occupied.some(b => overlaps(b, box))) continue;
        labels[i].style.transform = "translate(" + dx + "px," + (offset.y - 10) + "px)";
        occupied.push(box); show = true; break;
      }
      labels[i].style.opacity = show ? "1" : "0";
    }
  }
  function draw(now: number) {
    raf = 0;
    if (!landReady || !width || !height) return;
    const delta = lastTime ? Math.min(64, now - lastTime) : 16;
    lastTime = now; elapsed += delta;
    if (flight) {
      const t = clamp((now - flight.start) / flight.duration, 0, 1);
      const ease = t * t * (3 - 2 * t);
      const a = flight.from, b = flight.to;
      // Interpolate the world point at the view centre, independently of zoom.
      const cx = frame.left + frame.width / 2, cy = frame.top + frame.height / 2;
      const scale = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), ease));
      camera = { scale, x: cx - mix((cx - a.x) / a.scale, (cx - b.x) / b.scale, ease) * scale,
        y: cy - mix((cy - a.y) / a.scale, (cy - b.y) / b.scale, ease) * scale };
      dirty = true;
      if (t === 1) flight = undefined;
    }
    if (dirty) {
      points = coordinates.map(p => screen(p, camera));
      const longitude = (frame.left + frame.width / 2 - camera.x) / camera.scale;
      const projectedY = (frame.top + frame.height / 2 - camera.y) / camera.scale;
      const latitude = (Math.atan(Math.exp(-projectedY * Math.PI / 180 / 1.25)) - Math.PI / 4) * 180 / Math.PI / 0.4;
      onCoordinates?.(latitude, longitude);
      paintLand(landCtx, land, mask, camera, width, height, points, light, camera.scale <= worldScale(frame) * 1.01);
      const previous = new Map(routes.map(r => [r.id, r.emphasis]));
      routes = places.flatMap((p, i) => i === origin ? [] : [{
        id: p.id, curve: routeCurve(points[origin], points[i], i), index: i, duration: durations[i],
        emphasis: previous.get(p.id) ?? 0.62,
      }]);
      points.forEach((p, i) => { nodes[i].style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; });
      dirty = false; labelDirty = true;
    }
    if (labelDirty) { labelsLayout(); labelDirty = false; root.dataset.framed = "true"; }
    paintRoutes(routeCtx, routes, hover ?? selected, width, height, elapsed, delta, light, motion.matches);
    if (waveCanvas && waveCtx && !motion.matches && points[origin]) {
      const waveNumber = Math.floor(elapsed / waveInterval);
      if (waveNumber !== lastWave) {
        lastWave = waveNumber;
        onWave?.();
      }
      const start = points[origin];
      const radius = Math.hypot(Math.max(start.x, width - start.x), Math.max(start.y, height - start.y));
      const phase = (elapsed % waveInterval) / waveDuration;
      const edge = radius * phase;
      if (phase < 1 && edge > 1) {
        waveCtx.clearRect(0, 0, width, height);
        waveCtx.drawImage(base, 0, 0, width, height);
        waveCtx.globalCompositeOperation = "source-in";
        const wave = waveCtx.createRadialGradient(start.x, start.y, 0, start.x, start.y, edge);
        const fade = Math.min(1, phase * 8, (1 - phase) * 5);
        wave.addColorStop(0, "transparent");
        wave.addColorStop(0.7, "transparent");
        const color = light ? "165, 47, 14" : "245, 100, 62";
        wave.addColorStop(0.8, `rgba(${color}, ${(light ? 0.22 : 0.1) * fade})`);
        wave.addColorStop(0.89, `rgba(${color}, ${(light ? 0.8 : 0.38) * fade})`);
        wave.addColorStop(0.96, `rgba(${color}, ${(light ? 0.22 : 0.1) * fade})`);
        wave.addColorStop(1, "transparent");
        waveCtx.fillStyle = wave;
        waveCtx.fillRect(0, 0, width, height);
        waveCtx.globalCompositeOperation = "source-over";
        routeCtx.drawImage(waveCanvas, 0, 0, width, height);
      }
    }
    if (flight || (!motion.matches && routes.length > 0)) schedule();
  }
  const durations = places.map(travelDuration);
  function move(to: Camera, duration = 950) {
    flight = undefined;
    if (motion.matches) camera = to;
    else flight = { start: performance.now(), from: camera, to, duration };
    dirty = true; schedule();
  }
  function resize() {
    const bounds = root.getBoundingClientRect();
    const rootStyle = getComputedStyle(root);
    const areaStyle = getComputedStyle(focusArea);
    viewportOrigin = { x: bounds.left, y: bounds.top };
    // The preview can be inside a scaled reveal. Canvas and marker positions
    // must use layout pixels rather than the transformed screen dimensions.
    const nextWidth = parseFloat(rootStyle.width), nextHeight = parseFloat(rootStyle.height);
    if (!Number.isFinite(nextWidth) || !Number.isFinite(nextHeight) || nextWidth <= 0 || nextHeight <= 0) return;
    // Limit canvas memory and full-screen compositing on high-density phones.
    const nextDpr = Math.min(window.devicePixelRatio || 1, matchMedia("(max-width: 760px)").matches ? 1.5 : 2);
    const nextFrame = {
      left: parseFloat(areaStyle.left),
      top: parseFloat(areaStyle.top),
      width: parseFloat(areaStyle.width),
      height: parseFloat(areaStyle.height),
    };
    // Hidden or not-yet-laid-out maps can report "auto" or zero dimensions.
    // Wait for the resize observer to report a usable frame before fitting.
    if (!Object.values(nextFrame).every(Number.isFinite) || nextFrame.width <= 0 || nextFrame.height <= 0) return;
    if (width === nextWidth && height === nextHeight && dpr === nextDpr &&
      frame.left === nextFrame.left && frame.top === nextFrame.top &&
      frame.width === nextFrame.width && frame.height === nextFrame.height) return;
    const canvasChanged = width !== nextWidth || height !== nextHeight || dpr !== nextDpr;
    if (!canvasChanged) {
      const dx = nextFrame.left + nextFrame.width / 2 - (frame.left + frame.width / 2);
      const dy = nextFrame.top + nextFrame.height / 2 - (frame.top + frame.height / 2);
      frame = nextFrame;
      camera = { ...camera, x: camera.x + dx, y: camera.y + dy };
      if (flight) {
        flight.from = { ...flight.from, x: flight.from.x + dx, y: flight.from.y + dy };
        flight.to = { ...flight.to, x: flight.to.x + dx, y: flight.to.y + dy };
      }
      dirty = true; schedule();
      return;
    }
    width = nextWidth; height = nextHeight; dpr = nextDpr; frame = nextFrame;
    for (const canvas of [base, overlay]) {
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (waveCanvas && waveCtx) {
      waveCanvas.width = Math.round(width * dpr); waveCanvas.height = Math.round(height * dpr);
      waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    widths = labels.map(label => label.offsetWidth);
    flight = undefined; camera = framing(); dirty = true; schedule();
  }
  function zoomAround(p: Point, factor: number, target = camera) {
    const scale = clamp(target.scale * factor, worldScale(frame), maxScale);
    if (scale === worldScale(frame)) {
      return { scale, x: frame.left + frame.width / 2,
        y: frame.top + frame.height / 2 - (worldNorth + worldSouth) / 2 * scale };
    }
    const ratio = scale / target.scale;
    return constrain({ scale, x: p.x + (target.x - p.x) * ratio, y: p.y + (target.y - p.y) * ratio }, frame);
  }
  function pan(dx: number, dy: number) {
    camera = constrain({ ...camera, x: camera.x + dx, y: camera.y + dy }, frame);
    flight = undefined; dirty = true; schedule();
  }
  function zoom(factor: number) {
    move(zoomAround({ x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 }, factor, flight?.to), 260);
  }
  function focus(id: string | null) {
    selected = id; hover = null;
    if (width && height) move(framing());
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root); resizeObserver.observe(focusArea);
  function activity() {
    if (document.hidden || !visible) { cancelAnimationFrame(raf); raf = 0; lastTime = 0; }
    else schedule();
  }
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; activity(); });
  intersection.observe(root);
  const theme = new MutationObserver(() => {
    light = document.documentElement.dataset.theme === "light"; dirty = true; schedule();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("portfolio:theme-change", () => {
    light = document.documentElement.dataset.theme === "light";
    dirty = true;
    if (visible && !document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      draw(performance.now());
    }
  }, options);
  document.addEventListener("visibilitychange", activity, options);
  window.addEventListener("resize", resize, options);
  motion.addEventListener("change", () => { if (flight) { camera = flight.to; flight = undefined; } dirty = true; schedule(); }, options);
  void document.fonts.ready.then(() => { if (!disposed) { widths = labels.map(label => label.offsetWidth); labelDirty = true; schedule(); } });
  void loadLand().then(result => { if (!disposed) { land = result; landReady = true; dirty = true; onReady?.(); schedule(); } })
    .catch(() => { if (!disposed) { landReady = true; dirty = true; onError(); schedule(); } });

  if (interactive) {
    const pointers = new Map<number, Point>();
    let start: Point | undefined, dragged = false;
    const local = (event: MouseEvent) => ({ x: event.clientX - viewportOrigin.x, y: event.clientY - viewportOrigin.y });
    root.addEventListener("wheel", e => {
      e.preventDefault();
      const wheelZoom = e.ctrlKey || e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 48 && !e.deltaX && !e.shiftKey);
      if (wheelZoom) {
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
        move(zoomAround(local(e), Math.exp(-clamp(delta, -300, 300) * (e.ctrlKey ? 0.012 : 0.003)), flight?.to), e.ctrlKey ? 75 : 160);
      } else pan(e.shiftKey ? -e.deltaY : -e.deltaX, e.shiftKey ? 0 : -e.deltaY);
    }, { ...options, passive: false });
    root.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      flight = undefined;
      const p = local(e);
      if (!pointers.size) { start = p; dragged = false; }
      else dragged = true;
      pointers.set(e.pointerId, p);
      // Capture on the original button so taps retain their native click target.
      (e.target instanceof Element ? e.target : root).setPointerCapture(e.pointerId);
    }, options);
    root.addEventListener("pointermove", e => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const p = local(e);
      const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
      pointers.set(e.pointerId, p);
      if (other) {
        const midpoint = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 };
        const distance = Math.hypot(other.x - prev.x, other.y - prev.y);
        if (distance > 1) camera = zoomAround(midpoint, Math.hypot(other.x - p.x, other.y - p.y) / distance);
        pan((p.x - prev.x) / 2, (p.y - prev.y) / 2);
      } else {
        if (!dragged && start && Math.hypot(p.x - start.x, p.y - start.y) < 4) return;
        pan(p.x - prev.x, p.y - prev.y);
      }
      dragged = true; root.dataset.panning = "true";
    }, options);
    const release = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (!pointers.size) { start = undefined; delete root.dataset.panning; }
    };
    root.addEventListener("lostpointercapture", release, options);
    root.addEventListener("pointerup", release, options);
    root.addEventListener("pointercancel", release, options);
    root.addEventListener("click", e => { if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); } }, { ...options, capture: true });
    root.addEventListener("keydown", e => {
      const shifts: Record<string, Point> = { ArrowLeft: { x: 70, y: 0 }, ArrowRight: { x: -70, y: 0 }, ArrowUp: { x: 0, y: 70 }, ArrowDown: { x: 0, y: -70 } };
      if (shifts[e.key]) { e.preventDefault(); pan(shifts[e.key].x, shifts[e.key].y); }
      if (["+", "=", "-"].includes(e.key)) { e.preventDefault(); zoom(e.key === "-" ? 0.67 : 1.5); }
    }, options);
  }
  resize();
  return { focus, zoom, highlight(id: string | null) { hover = id; labelDirty = true; schedule(); },
    dispose() { disposed = true; cancelAnimationFrame(raf); abort.abort(); resizeObserver.disconnect(); intersection.disconnect(); theme.disconnect(); } };
}
