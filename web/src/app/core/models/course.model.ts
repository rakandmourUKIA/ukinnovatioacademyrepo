export interface Course {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  price: number;
  durationHours: number;
  isFeatured: boolean;
}
