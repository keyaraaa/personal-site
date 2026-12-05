// Turns the Kazakhstan outline (Natural Earth, via world.geo.json) into a dot map,
// and places the two points of the route: Munaily District (school) and Almaty (KBTU).

const STEP = 0.62; // degrees between dots
const MID_LAT = 48; // latitude used to correct east-west stretching

const PLACES = {
  from: { lon: 51.3, lat: 43.6 }, // Munaily District, Mangystau Region
  to: { lon: 76.9, lat: 43.25 }, // Almaty
};

export function buildMap(geo) {
  const polys = [];
  for (const f of geo.features) {
    const g = f.geometry;
    if (g.type === 'Polygon') polys.push(g.coordinates);
    if (g.type === 'MultiPolygon') polys.push(...g.coordinates);
  }
  const pts = polys.flatMap((p) => p[0]);
  const minLon = Math.min(...pts.map((p) => p[0]));
  const maxLon = Math.max(...pts.map((p) => p[0]));
  const minLat = Math.min(...pts.map((p) => p[1]));
  const maxLat = Math.max(...pts.map((p) => p[1]));
  const kx = Math.cos((MID_LAT * Math.PI) / 180);
  const SCALE = 16; // svg units per degree
  const PAD = 14;

  const project = (lon, lat) => [
    +(PAD + (lon - minLon) * kx * SCALE).toFixed(1),
    +(PAD + (maxLat - lat) * SCALE).toFixed(1),
  ];

  const inside = (lon, lat) => polys.some((poly) => inRing(lon, lat, poly[0]) && !poly.slice(1).some((h) => inRing(lon, lat, h)));

  const dots = [];
  for (let lat = maxLat - STEP / 2; lat > minLat; lat -= STEP) {
    for (let lon = minLon + STEP / 2; lon < maxLon; lon += STEP / kx) {
      if (inside(lon, lat)) dots.push(project(lon, lat));
    }
  }

  const width = +(PAD * 2 + (maxLon - minLon) * kx * SCALE).toFixed(0);
  const height = +(PAD * 2 + (maxLat - minLat) * SCALE).toFixed(0);
  const a = project(PLACES.from.lon, PLACES.from.lat);
  const b = project(PLACES.to.lon, PLACES.to.lat);
  // A gentle arc bending north between the two points.
  const cx = (a[0] + b[0]) / 2;
  const cy = Math.min(a[1], b[1]) - (b[0] - a[0]) * 0.32;
  const route = `M${a[0]} ${a[1]} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0]} ${b[1]}`;

  return { width, height, dots, from: a, to: b, route };
}

function inRing(x, y, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
