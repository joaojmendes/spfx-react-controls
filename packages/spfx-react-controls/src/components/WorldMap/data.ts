 

/** Country enriched with map coordinates in [longitude, latitude] order. */

export interface data {
  id: string;
  name: string;
  imageUrl: string;
  link: string;
  coordinates: [longitude: number, latitude: number];
}
