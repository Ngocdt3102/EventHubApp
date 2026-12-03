import React, { useState } from 'react';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import EventImageBackground from '../../components/EventImageBackground';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { EventData } from '../../types/EventData';

type EventDetailsRoute = {
  EventDetails: {
    event: EventData;
  };
};

const EventDetailsScreen = () => {
  const { bookEvent, bookings, bookmarks, saveBookmark } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<EventDetailsRoute, 'EventDetails'>>();
  const { event } = params;
  const isFavorite = bookmarks.includes(event.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <EventImageBackground
            event={event}
            style={styles.hero}
            imageStyle={styles.heroImage}
          >
            <View style={styles.heroOverlay} />
            <View style={styles.heroToolbar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={() => navigation.goBack()}
                style={styles.heroIconButton}
              >
                <Feather name="arrow-left" size={20} color={colors.text} />
              </Pressable>
              <View style={styles.heroActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Share event"
                  onPress={() => navigation.navigate('ShareEvent', { event })}
                  style={styles.heroIconButton}
                >
                  <Feather name="share-2" size={18} color={colors.text} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Invite friends"
                  onPress={() => navigation.navigate('InviteFriend', { eventId: event.id, title: event.title })}
                  style={styles.heroIconButton}
                >
                  <Feather name="user-plus" size={18} color={colors.text} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isFavorite ? 'Remove from favorites' : 'Add to favorites'
                  }
                  disabled={busy}
                  onPress={() => submit(() => saveBookmark(event.id, !isFavorite))}
                  style={styles.heroIconButton}
                >
                  <Feather
                    name="heart"
                    size={19}
                    color={isFavorite ? '#FF5A7A' : colors.text}
                  />
                </Pressable>
              </View>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </EventImageBackground>

          <View style={styles.details}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{event.title}</Text>
              <View style={styles.ratingBadge}>
                <Feather name="star" size={14} color="#FFB648" />
                <Text style={styles.ratingText}>4.8</Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('OrganizerProfile')}
              style={styles.organizerRow}
            >
              <View style={styles.organizerAvatar}>
                <Feather name="music" size={17} color={colors.primary} />
              </View>
              <View style={styles.organizerInfo}>
                <Text style={styles.organizerName}>EventHub Organizer</Text>
                <Text style={styles.organizerCaption}>Event organizer</Text>
              </View>
              <View style={styles.followButton}>
                <Text style={styles.followText}>Follow</Text>
              </View>
            </Pressable>

            <View style={styles.factsCard}>
              <View style={styles.factRow}>
                <View style={styles.factIcon}>
                  <Feather name="calendar" size={18} color={colors.primary} />
                </View>
                <View style={styles.factText}>
                  <Text style={styles.factTitle}>{event.date}</Text>
                  <Text style={styles.factCaption}>Date and time</Text>
                </View>
              </View>
              <View style={styles.factDivider} />
              <View style={styles.factRow}>
                <View style={styles.factIcon}>
                  <Feather name="map-pin" size={18} color={colors.primary} />
                </View>
                <View style={styles.factText}>
                  <Text style={styles.factTitle} numberOfLines={1}>
                    {event.location}
                  </Text>
                  <Text style={styles.factCaption}>Event location</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open map"
                  onPress={() => navigation.navigate('MapView', { event })}
                  style={styles.mapButton}
                >
                  <Feather name="navigation" size={16} color={colors.primary} />
                </Pressable>
              </View>
            </View>

            <Text style={styles.sectionTitle}>About Event</Text>
            <Text style={styles.description}>
              {event.description || `Join us for an unforgettable ${event.category.toLowerCase()} event featuring a great atmosphere and memorable moments.`}
            </Text>

            <Text style={styles.sectionTitle}>Event gallery</Text>
            <View style={styles.galleryRow}>
              <EventImageBackground
                event={event}
                style={styles.galleryImage}
                imageStyle={styles.galleryImageCorners}
              />
              <View style={[styles.galleryImage, styles.galleryPlaceholder]}>
                <Feather name="image" size={20} color="#A1A1AF" />
              </View>
              <View style={[styles.galleryImage, styles.galleryPlaceholder]}>
                <Feather name="plus" size={22} color="#A1A1AF" />
              </View>
            </View>
          </View>
        </ScrollView>

        {message ? <Text accessibilityRole="alert" style={styles.bookingError}>{message}</Text> : null}
        {bookings.some(booking => booking.eventId === event.id) && Number(event.price.replace(/[^0-9.]/g, '')) > 0 ? (
          <Pressable accessibilityRole="button" style={{ padding: 12, alignItems: 'center' }}
            onPress={() => navigation.navigate('Checkout', { eventId: event.id })}>
            <Text style={{ color: colors.primary }}>Ticket payment</Text>
          </Pressable>
        ) : null}
        <View style={styles.bookingBar}>
          <View>
            <Text style={styles.priceCaption}>Price</Text>
            <Text style={styles.price}>{event.price}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={busy || bookings.some((booking) => booking.eventId === event.id)}
            onPress={() => submit(() => bookEvent(event.id))}
            style={({ pressed }) => [
              styles.bookButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.bookButtonText}>{bookings.some((booking) => booking.eventId === event.id) ? 'RESERVED' : busy ? 'RESERVING...' : 'RESERVE TICKET'}</Text>
            <Feather name="arrow-right" size={17} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F8FC',
  },
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  hero: {
    height: 300,
    justifyContent: 'space-between',
  },
  heroImage: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20,18,38,0.12)',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  heroIconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    marginHorizontal: 22,
    marginBottom: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(18,13,38,0.55)',
  },
  categoryText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
  details: {
    paddingHorizontal: 22,
    paddingTop: 21,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    lineHeight: 29,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 11,
    backgroundColor: colors.white,
  },
  ratingText: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
  },
  organizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 19,
  },
  organizerAvatar: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#EEF0FF',
  },
  organizerInfo: {
    flex: 1,
    marginLeft: 11,
  },
  organizerName: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  organizerCaption: {
    color: '#90909D',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    marginTop: 4,
  },
  followButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EEF0FF',
  },
  followText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
  factsCard: {
    marginTop: 22,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
  },
  factIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#F1F2FF',
  },
  factText: {
    flex: 1,
    marginLeft: 12,
  },
  factTitle: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  factCaption: {
    color: '#9999A5',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    marginTop: 4,
  },
  factDivider: {
    height: 1,
    backgroundColor: '#F1F1F5',
    marginLeft: 52,
  },
  mapButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#F1F2FF',
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    marginTop: 24,
    marginBottom: 9,
  },
  description: {
    color: '#777785',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 20,
  },
  galleryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  galleryImage: {
    flex: 1,
    height: 84,
    borderRadius: 13,
    overflow: 'hidden',
  },
  galleryImageCorners: {
    borderRadius: 13,
  },
  galleryPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBEBF1',
  },
  bookingError: { color: '#A32030', paddingHorizontal: 16, paddingVertical: 8 },
  bookingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F4',
  },
  priceCaption: {
    color: '#92929E',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
  },
  price: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    marginTop: 3,
  },
  bookButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 20,
    borderRadius: 13,
    backgroundColor: colors.primary,
  },
  bookButtonText: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  buttonPressed: {
    opacity: 0.82,
  },
});

export default EventDetailsScreen;
