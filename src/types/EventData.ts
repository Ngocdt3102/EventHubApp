import { ImageSourcePropType } from 'react-native';

export interface EventData {
  id: string;
  category: string;
  title: string;
  date: string;
  localDate?: string;
  day: string;
  location: string;
  price: string;
  description?: string;
  image: string | ImageSourcePropType;
  fallbackImage?: ImageSourcePropType;
}
