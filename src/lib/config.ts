export const APP_NAME = "Tezly";
export const APP_TAGLINE = "Groceries in minutes";
export const CITY = "Bangalore";

export const PRESET_LOCATIONS = [
  { label: "Indiranagar", lat: 12.9784, lng: 77.6408 },
  { label: "Koramangala", lat: 12.9352, lng: 77.6245 },
  { label: "Whitefield", lat: 12.9698, lng: 77.7500 },
  { label: "HSR Layout", lat: 12.9116, lng: 77.6389 },
  { label: "Jayanagar", lat: 12.9250, lng: 77.5938 },
] as const;

export const ORDER_SIM_SECONDS = Number(process.env.ORDER_SIM_SECONDS ?? 30);

export const LOCATION_COOKIE = "tz_loc";
