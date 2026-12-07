import { distanceKm, onCurve, project, type Camera, type Curve, type Point } from "./geometry";
import { home, type TravelPlace } from "@/data/travel";

type Land = { path: Path2D; left: number; top: number; right: number; bottom: number };
let geometry: Promise<Land[]> | undefined;

export function loadLand(): Promise<Land[]> {
  geometry ??= fetch("/maps/land-50m.json").then(async response => {
    if (!response.ok) throw new Error("Coastline unavailable");
    const data: { coordinates: number[][][][] } = await response.json();
    const shapes: Land[] = [];
    let processed = 0;
    for (const polygon of data.coordinates) {
      const path = new Path2D();
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const ring of polygon) {
        for (const [i, [lon, lat]] of ring.entries()) {
          const { x, y } = project(lon, lat);
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
          if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
          // Let scrolling and other animations paint while the coastline is built.
          if (++processed % 2048 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0));
        }
        path.closePath();
      }
      shapes.push({ path, left, right, top, bottom });
    }
    return shapes;
  }).catch(error => { geometry = undefined; throw error; });
  return geometry;
}

export function dotMask(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 12;
  const brush = tile.getContext("2d")!;
  brush.fillRect(0, 0, 3.7, 3.7);
  const mask = ctx.createPattern(tile, "repeat")!;
  mask.setTransform(new DOMMatrix().scale(0.5));
  return mask;
}

export function paintLand(ctx: CanvasRenderingContext2D, land: Land[], mask: CanvasPattern, camera: Camera,
  width: number, height: number, points: Point[], light: boolean, worldView: boolean) {
  ctx.clearRect(0, 0, width, height);
  const { scale, x, y } = camera;
  const west = -x / scale, east = (width - x) / scale, north = -y / scale, south = (height - y) / scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (worldView) {
    ctx.beginPath();
    ctx.rect(-180, -200, 360, project(0, -60).y + 200);
    ctx.clip();
  }
  ctx.fillStyle = light ? "#bdad8e" : "#625a4a";
  for (const shape of land) {
    if (shape.right < west || shape.left > east || shape.top > south || shape.bottom < north) continue;
    ctx.fill(shape.path, "evenodd");
  }
  ctx.restore();
  ctx.globalCompositeOperation = "source-atop";
  for (const p of points) {
    const radius = 60;
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
    glow.addColorStop(0, light ? "#bf3a12" : "#f5643e"); glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "source-over";
}

export type Route = { id: string; curve: Curve; duration: number; index: number; emphasis: number };
export function travelDuration(place: TravelPlace) {
  return 3300 + Math.min(2700, distanceKm(home.coordinates, place.coordinates) * 2.6);
}
export function paintRoutes(ctx: CanvasRenderingContext2D, routes: Route[], active: string | null,
  width: number, height: number, time: number, delta: number, light: boolean, reduced: boolean) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  for (const route of routes) {
    const { a, b, c } = route.curve;
    const age = reduced ? 1 : Math.min(1, Math.max(0, (time - route.index * 80) / 1000));
    if (age === 0) continue;
    const target = !active || active === home.id ? 0.62 : active === route.id ? 1 : 0.22;
    route.emphasis += (target - route.emphasis) * (reduced ? 1 : 1 - Math.exp(-delta / 65));
    const intensity = route.emphasis;
    const end = onCurve(route.curve, age);
    ctx.globalAlpha = intensity;
    ctx.lineWidth = 0.65 + intensity * 0.65;
    ctx.strokeStyle = light ? "#a6472b" : "#e9977e";
    if (intensity > 0.75) {
      ctx.shadowColor = light ? "rgba(191,58,18,.32)" : "rgba(245,100,62,.5)";
      ctx.shadowBlur = (intensity - 0.75) * 12;
    }
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(a.x + age * (c.x - a.x), a.y + age * (c.y - a.y), end.x, end.y);
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (reduced || age < 1) continue;
    // Draw an exact quadratic sub-curve with a transparent tail and a bright tip.
    const phase = ((time / route.duration + route.index * 0.381966) % 1) * 1.26;
    if (phase >= 1.095) continue;
    const t0 = Math.max(0, phase - 0.095), t1 = Math.min(1, phase);
    const tail = onCurve(route.curve, t0), head = onCurve(route.curve, t1);
    if (Math.hypot(head.x - tail.x, head.y - tail.y) < 0.5) continue;
    const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(1, light ? "#bf3a12" : "#f6eddc");
    ctx.globalAlpha = intensity * Math.min(1, (1.095 - phase) / 0.095);
    ctx.strokeStyle = gradient; ctx.lineWidth = 1.7;
    const dt = t1 - t0;
    ctx.beginPath(); ctx.moveTo(tail.x, tail.y);
    ctx.quadraticCurveTo(tail.x + dt * ((1 - t0) * (c.x - a.x) + t0 * (b.x - c.x)),
      tail.y + dt * ((1 - t0) * (c.y - a.y) + t0 * (b.y - c.y)), head.x, head.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
