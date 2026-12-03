import { useCallback, useEffect, useState } from 'react';
import { api } from '../auth/authApi';
import { EventData } from '../types/EventData';
import { events as sampleEvents } from './events';

export type Profile = { id: string; email: string; name: string; about: string; photo: string; interests: string[] };
export type Booking = { eventId: string; bookedAt: number };
export type EventInput = { title: string; category: string; localDate: string; location: string; price: number; capacity: number; description: string; image: string };

export function useAccountData(accessToken: string | null) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [published, setPublished] = useState<EventData[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [dataError, setDataError] = useState('');
  useEffect(() => {
    let active = true;
    setProfile(null);
    setBookings([]);
    setBookmarks([]);
    setPublished([]);
    setDataError('');
    if (!accessToken) return;
    Promise.allSettled([
      api<{ profile: Profile }>('me', undefined, accessToken),
      api<{ events: EventData[] }>('events'),
      api<{ bookings: Booking[] }>('bookings', undefined, accessToken),
      api<{ bookmarks: string[] }>('bookmarks', undefined, accessToken),
    ]).then(([account, catalog, tickets, saved]) => {
      if (!active) return;
      if (saved.status === 'fulfilled') setBookmarks(saved.value.bookmarks);
      if (account.status === 'fulfilled') setProfile(account.value.profile);
      if (catalog.status === 'fulfilled') setPublished(catalog.value.events);
      if (tickets.status === 'fulfilled') setBookings(tickets.value.bookings);
      else setDataError(tickets.reason instanceof Error ? tickets.reason.message : 'Could not load your tickets.');
    });
    return () => { active = false; };
  }, [accessToken]);

  const saveProfile = async (value: Pick<Profile, 'name' | 'about' | 'photo' | 'interests'>) => {
    const result = await api<{ profile: Profile }>('profile', value, accessToken);
    setProfile(result.profile);
  };
  const createEvent = async (value: EventInput) => {
    const result = await api<{ event: EventData }>('events', value, accessToken);
    setPublished((current) => [result.event, ...current.filter((event) => event.id !== result.event.id)]);
    return result.event;
  };
  const bookEvent = async (eventId: string) => {
    const result = await api<{ booking: Booking }>('bookings', { eventId }, accessToken);
    setBookings((current) => [result.booking, ...current.filter((item) => item.eventId !== eventId)]);
  };
  const saveBookmark = async (eventId: string, saved: boolean) => {
    await api('bookmarks', { eventId, saved }, accessToken);
    setBookmarks(current => saved ? [...new Set([...current, eventId])] : current.filter(id => id !== eventId));
  };
  const request = useCallback(<T,>(path: string, body?: object) => api<T>(path, body, accessToken), [accessToken]);
  return { bookmarks, saveBookmark, request, profile, events: published.length ? [...published, ...sampleEvents] : sampleEvents, bookings, dataError, saveProfile, createEvent, bookEvent };
}
