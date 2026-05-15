import { ROUTE_COORDINATE_OVERRIDES } from "../data/busRoutes.js";

const ROUTE_13_STOPS = [
  { name: "Rythu Bazaar", time: "08:02" },
  { name: "HUDA Park Vanasthalipuram", time: "08:04" },
  { name: "Shiva Sindhu Vanasthalipuram", time: "08:07" },
  { name: "Vydehi Nagar Circle", time: "08:11" },
  { name: "B.N. Reddy Signal", time: "08:13" },
  { name: "Hasthinapuram", time: "08:15" },
  { name: "Omkar Nagar", time: "08:18" },
  { name: "Sagar Ring Road", time: "08:20" },
  { name: "TKR Kaman", time: "08:23" },
  { name: "Gayatrinagar", time: "08:25" },
  { name: "Manda Mallamma", time: "08:29" },
  { name: "VCE", time: "09:30" },
];

function parseTime(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function interpolatePosition(pos1, pos2, fraction) {
  return {
    lat: pos1.lat + (pos2.lat - pos1.lat) * fraction,
    lng: pos1.lng + (pos2.lng - pos1.lng) * fraction,
  };
}

export function getBusLocationAtTime(currentTime) {
  const now = new Date(currentTime);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const stops = ROUTE_13_STOPS.map(stop => ({
    ...stop,
    minutes: parseTime(stop.time),
    ...ROUTE_COORDINATE_OVERRIDES["13"].find(s => s.name === stop.name),
  }));

  // Find the segment
  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (currentMinutes >= start.minutes && currentMinutes <= end.minutes) {
      if (currentMinutes === end.minutes) {
        return [end.lat, end.lng];
      }
      const fraction = (currentMinutes - start.minutes) / (end.minutes - start.minutes);
      const pos = interpolatePosition(start, end, fraction);
      return [pos.lat, pos.lng];
    }
  }

  // If before start or after end, return first or last
  if (currentMinutes < stops[0].minutes) {
    return [stops[0].lat, stops[0].lng];
  }
  return [stops[stops.length - 1].lat, stops[stops.length - 1].lng];
}

export function getNextBusLocation() {
  const now = new Date();
  return getBusLocationAtTime(now);
}