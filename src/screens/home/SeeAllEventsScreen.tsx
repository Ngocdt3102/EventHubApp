import React, { useMemo, useState } from 'react';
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
import { useAuthSession } from '../../auth/AuthSession';
import { eventMonthLabel, matchesEventDate } from '../../data/eventDates';
import { EventFilters } from '../../types/EventFilters';

const categories = ['All', 'Music', 'Food', 'Art', 'Sports', 'Technology'];
type SeeAllRoute = {
  SeeAllEvents: {
    filters?: EventFilters;
  };
};

const SeeAllEventsScreen = () => {
  const { events } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<SeeAllRoute, 'SeeAllEvents'>>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const filters = params?.filters;

  const visibleEvents = useMemo(
    () => {
      return events.filter((event) => {
        const eventPrice = Number.parseFloat(
          event.price.replace(/[^\d.]/g, ''),
        );
        const matchesCategory =
          selectedCategory === 'All' || event.category === selectedCategory;
        const matchesFilters =
          (!filters?.categories.length ||
            filters.categories.includes(event.category)) &&
          (!filters || eventPrice >= filters.minPrice) &&
          (!filters || eventPrice <= filters.maxPrice) &&
          matchesEventDate(event.localDate, filters?.date) &&
        (!filters?.location ||
            event.location.toLowerCase().includes(filters.location.toLowerCase()));

        return matchesCategory && matchesFilters;
      });
    },
    [events, filters, selectedCategory],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Upcoming Events</Text>
            <Text style={styles.subtitle}>Find your next experience</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search events"
            onPress={() => navigation.navigate('SearchScreen', { query: '' })}
            style={styles.searchButton}
          >
            <Feather name="search" size={19} color={colors.primary} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category;

            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  isSelected && styles.categoryChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.listHeading}>
          <Text style={styles.listTitle}>Events near you</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter events"
            onPress={() =>
              navigation.navigate('Filter', {
                returnTo: 'SeeAllEvents',
                filters,
              })
            }
            style={styles.sortButton}
          >
            <Feather name="sliders" size={15} color={colors.primary} />
            <Text style={styles.sortText}>Filter</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.eventList}
        >
          {visibleEvents.length > 0 ? (
            visibleEvents.map((event) => (
              <Pressable
                key={event.id}
                accessibilityRole="button"
                accessibilityLabel={`View ${event.title}`}
                onPress={() => navigation.navigate('EventDetails', { event })}
                style={({ pressed }) => [
                  styles.eventCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <EventImageBackground
                  event={event}
                  style={styles.eventImage}
                  imageStyle={styles.eventImageCorners}
                >
                  <View style={styles.dateBadge}>
                    <Text style={styles.month}>{eventMonthLabel(event.localDate)}</Text>
                    <Text style={styles.day}>{event.day}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Save ${event.title}`}
                    onPress={(pressEvent) => pressEvent.stopPropagation()}
                    style={styles.favoriteButton}
                  >
                    <Feather name="heart" size={17} color={colors.text} />
                  </Pressable>
                </EventImageBackground>

                <View style={styles.eventInfo}>
                  <View style={styles.categoryTag}>
                    <Text style={styles.categoryTagText}>{event.category}</Text>
                  </View>
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {event.title}
                  </Text>
                  <View style={styles.metaRow}>
                    <Feather name="calendar" size={13} color={colors.primary} />
                    <Text style={styles.metaText}>{event.date}</Text>
                  </View>
                  <View style={styles.bottomRow}>
                    <View style={styles.metaRow}>
                      <Feather name="map-pin" size={13} color={colors.primary} />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {event.location}
                      </Text>
                    </View>
                    <Text style={styles.price}>{event.price}</Text>
                  </View>
                </View>
              </Pressable>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Feather name="calendar" size={28} color="#A0A3B1" />
              <Text style={styles.emptyTitle}>No events in this category</Text>
              <Text style={styles.emptyText}>Choose another category to explore.</Text>
            </View>
          )}
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 17,
    backgroundColor: colors.white,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#F6F6FA',
  },
  headerCopy: {
    flex: 1,
    marginLeft: 13,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 17,
  },
  subtitle: {
    color: '#8D8D9A',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginTop: 3,
  },
  searchButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#EEF0FF',
  },
  categoryList: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    gap: 9,
  },
  categoryChip: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EEEEF3',
  },
  categoryChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    color: '#797987',
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
  categoryTextSelected: {
    color: colors.white,
  },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 22,
    marginTop: 7,
    marginBottom: 12,
  },
  listTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EEF0FF',
  },
  sortText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
  },
  eventList: {
    paddingHorizontal: 22,
    paddingBottom: 28,
    gap: 15,
  },
  eventCard: {
    overflow: 'hidden',
    borderRadius: 17,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#F0F0F4',
  },
  cardPressed: {
    opacity: 0.85,
  },
  eventImage: {
    height: 157,
  },
  eventImageCorners: {
    borderTopLeftRadius: 17,
    borderTopRightRadius: 17,
  },
  dateBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 43,
    height: 49,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.white,
  },
  month: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    letterSpacing: 0.6,
  },
  day: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 17,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  eventInfo: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: '#EEF0FF',
  },
  categoryTagText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 9,
  },
  eventTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 7,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: 7,
  },
  metaText: {
    flex: 1,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  price: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    borderRadius: 17,
    backgroundColor: colors.white,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    marginTop: 13,
  },
  emptyText: {
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
});

export default SeeAllEventsScreen;
