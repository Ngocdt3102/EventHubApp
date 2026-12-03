export type EventDateFilter = 'Today' | 'Tomorrow' | 'This week' | { exact: string };

export type EventFilters = {
  categories: string[];
  minPrice: number;
  maxPrice: number;
  location: string;
  date?: EventDateFilter;
};
