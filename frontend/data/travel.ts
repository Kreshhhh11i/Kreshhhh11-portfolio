export type PlaceRole = "home" | "birthplace" | "native" | "raised" | "current" | "visited";
export type Scene = "urban" | "metropolitan" | "coastal" | "mountains" | "hometown" | "default";
export type Coordinates = { latitude: number; longitude: number };
export type TravelPlace = {
  id: string;
  name: string;
  state: string;
  country: string;
  coordinates: Coordinates;
  roles: PlaceRole[];
  scene: Scene;
  locality?: string;
  description?: string;
  visitedYears?: number[];
  labelOffset?: { x: number; y: number };
};

// One entry per place. Birthplace, native place, childhood residence, years
// and first-person memories are pending confirmation; hometown is confirmed.
// City-centre coordinates: GeoNames (CC BY 4.0), IDs listed in public/maps/SOURCES.txt.
export const homeId = "chennai";
export const places: TravelPlace[] = [
  { id: "chennai", name: "Chennai", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 13.08784, longitude: 80.27847 }, roles: ["home", "current"], scene: "metropolitan",
    description: "My hometown and the starting point for the journeys on this map." },
  { id: "puducherry", name: "Puducherry", locality: "Pondicherry", state: "Puducherry", country: "India",
    coordinates: { latitude: 11.93381, longitude: 79.82979 }, roles: ["visited"], scene: "coastal",
    description: "A stop on the Coromandel Coast, looking out over the Bay of Bengal." },
  { id: "kodaikanal", name: "Kodaikanal", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 10.23925, longitude: 77.48932 }, roles: ["visited"], scene: "mountains",
    description: "A hill station high in the Palani Hills.", labelOffset: { x: -12, y: -8 } },
  { id: "madurai", name: "Madurai", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 9.919, longitude: 78.11953 }, roles: ["visited"], scene: "urban",
    description: "A temple city on the banks of the Vaigai." },
  { id: "varkala", name: "Varkala", state: "Kerala", country: "India",
    coordinates: { latitude: 8.7333, longitude: 76.7167 }, roles: ["visited"], scene: "coastal",
    description: "On this stretch of the Kerala coast, cliffs rise above the Arabian Sea.", labelOffset: { x: -12, y: 8 } },
  { id: "ooty", name: "Ooty", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 11.4134, longitude: 76.69521 }, roles: ["visited"], scene: "mountains",
    description: "A hill town tucked into the Nilgiris.", labelOffset: { x: -12, y: -6 } },
  { id: "yercaud", name: "Yercaud", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 11.77599, longitude: 78.20927 }, roles: ["visited"], scene: "mountains",
    description: "Up in the Shevaroy Hills, above the plains around Salem.", labelOffset: { x: -12, y: -10 } },
  { id: "tirupati", name: "Tirupati", state: "Andhra Pradesh", country: "India",
    coordinates: { latitude: 13.63551, longitude: 79.41989 }, roles: ["visited"], scene: "urban",
    description: "A temple city at the foot of the Tirumala hills." },
  { id: "wayanad", name: "Wayanad", state: "Kerala", country: "India",
    coordinates: { latitude: 11.605, longitude: 76.083 }, roles: ["visited"], scene: "mountains",
    description: "A landscape of forested hills and valleys in the Western Ghats.", labelOffset: { x: 4, y: -21 } },
  { id: "tada", name: "Tada", state: "Andhra Pradesh", country: "India",
    coordinates: { latitude: 13.58795, longitude: 80.03544 }, roles: ["visited"], scene: "mountains",
    description: "A stop in Andhra Pradesh, north of Chennai." },
  { id: "bangalore", name: "Bangalore", state: "Karnataka", country: "India",
    coordinates: { latitude: 12.97194, longitude: 77.59369 }, roles: ["visited"], scene: "metropolitan",
    description: "Karnataka's capital, known for its gardens and technology." },
  { id: "trichy", name: "Trichy", locality: "Tiruchirappalli", state: "Tamil Nadu", country: "India",
    coordinates: { latitude: 10.8155, longitude: 78.69651 }, roles: ["visited"], scene: "urban",
    description: "A historic city on the banks of the Kaveri." },
];

export const home = places.find(place => place.id === homeId)!;
export const current = places.find(place => place.roles.includes("current"));
export const groups = Array.from(new Set(places.map(place => place.state + ", " + place.country)))
  .map(region => ({ region, places: places.filter(place => place.state + ", " + place.country === region) }));
export const totals = { places: places.length, regions: groups.length, countries: new Set(places.map(place => place.country)).size };
export const roles: Record<PlaceRole, string> = {
  home: "Home", current: "Now", native: "Native", birthplace: "Born", raised: "Raised", visited: "Visited",
};
