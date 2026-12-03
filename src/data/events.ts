import { EventData } from '../types/EventData';

export const events: EventData[] = [
  {
    id: 'music-concert',
    category: 'Music',
    title: 'International Band Music Concert',
    date: 'Fri, Dec 18 • 8:00 PM',
    localDate: '2026-12-18',
    day: '18',
    location: 'Ho Chi Minh City',
    price: '$45.00',
    image: require('../assets/images/organizer-event-jazz.png'),
  },
  {
    id: 'food-festival',
    category: 'Food',
    title: 'Taste of Saigon Food Festival',
    date: 'Wed, Dec 23 • 4:30 PM',
    localDate: '2026-12-23',
    day: '23',
    fallbackImage: require('../assets/images/organizer-event-mothers-day.png'),
    location: 'District 1, Ho Chi Minh City',
    price: '$18.00',
    image:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'art-exhibition',
    category: 'Art',
    title: 'Contemporary Art & Design',
    date: 'Thu, Dec 24 • 10:00 AM',
    localDate: '2026-12-24',
    day: '24',
    fallbackImage: require('../assets/images/organizer-event-kids.png'),
    location: 'The Factory Contemporary Arts Centre',
    price: '$12.00',
    image:
      'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1000&q=85',
  },
];
