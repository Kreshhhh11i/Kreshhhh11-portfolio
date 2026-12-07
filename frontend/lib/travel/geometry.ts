import type { Coordinates, TravelPlace } from "@/data/travel";

export type Point = { x: number; y: number };
export type Camera = Point & { scale: number };
export type Frame = { left: number; top: number; width: number; height: number };
const rad = Math.PI / 180;
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Miller cylindrical projection in degree-sized world units, north up.
export function project(lon: number, lat: number): Point {
  return { x: lon, y: -1.25 / rad * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad)) };
}
export const pole = project(0, -90).y;
export const projected = (p: TravelPlace) => project(p.coordinates.longitude, p.coordinates.latitude);
export const nearLongitude = (lon: number, center: number) => lon + 360 * Math.round((center - lon) / 360);
export const screen = (p: Point, camera: Camera) => ({ x: p.x * camera.scale + camera.x, y: p.y * camera.scale + camera.y });
export const worldNorth = project(0, 85).y;
export const worldSouth = project(0, -60).y;
export const worldScale = (frame: Frame) => Math.min(frame.width / 360, frame.height / (worldSouth - worldNorth));
export const maxScale = 1800;

export function constrain(camera: Camera, frame: Frame): Camera {
  const middle = (frame.top + frame.height / 2 - camera.y) / camera.scale;
  const margin = Math.min(pole, frame.height / 2 / camera.scale);
  const centerX = frame.left + frame.width / 2;
  const horizontalMargin = Math.min(180, frame.width / 2 / camera.scale);
  const longitude = (centerX - camera.x) / camera.scale;
  return { ...camera, x: centerX - clamp(longitude, -180 + horizontalMargin, 180 - horizontalMargin) * camera.scale,
    y: frame.top + frame.height / 2 - clamp(middle, -pole + margin, pole - margin) * camera.scale };
}

export function fit(points: Point[], frame: Frame, mode: "preview" | "overview" | "detail"): Camera {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
  const overviewSpan = frame.width < 520 ? 9 : 14;
  const minSpan = mode === "preview" ? 12 : mode === "overview" ? overviewSpan : 1.5;
  const scale = clamp(Math.min(frame.width / Math.max(minSpan, (xmax - xmin) * 1.55),
    frame.height / Math.max(minSpan * 0.78, (ymax - ymin) * 1.5)), worldScale(frame), maxScale);
  return constrain({ scale, x: frame.left + frame.width / 2 - (xmax + xmin) / 2 * scale,
    y: frame.top + frame.height / 2 - (ymax + ymin) / 2 * scale }, frame);
}

export function distanceKm(a: Coordinates, b: Coordinates) {
  const sin2 = (d: number) => Math.sin(d * rad / 2) ** 2;
  const h = sin2(b.latitude - a.latitude) + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * sin2(b.longitude - a.longitude);
  return Math.round(12742 * Math.asin(Math.sqrt(clamp(h, 0, 1))));
}

export type Curve = { a: Point; b: Point; c: Point };
export function routeCurve(a: Point, b: Point, index: number): Curve {
  const dx = b.x - a.x, dy = b.y - a.y;
  const bend = (index % 3 === 0 ? -1 : 1) * (0.14 + (index % 4) * 0.037);
  return { a, b, c: { x: (a.x + b.x) / 2 - dy * bend, y: (a.y + b.y) / 2 + dx * bend } };
}
export function onCurve({ a, b, c }: Curve, t: number): Point {
  const s = 1 - t;
  return { x: s * s * a.x + 2 * s * t * c.x + t * t * b.x, y: s * s * a.y + 2 * s * t * c.y + t * t * b.y };
}
