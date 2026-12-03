import React, { useMemo, useState } from 'react';
import {
  DimensionValue,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';
import EventImageBackground from '../../components/EventImageBackground';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { useAuthSession } from '../../auth/AuthSession';
import { EventData } from '../../types/EventData';
import { matchesEventDate } from '../../data/eventDates';
import { EventFilters } from '../../types/EventFilters';

type MapParams = { event?: EventData; filters?: EventFilters };
type MapRoute = { MapView: MapParams; Map: MapParams };

const categoryColors: Record<string, string> = {
  Music: '#6976F8',
  Food: '#22CC9A',
  Art: '#16B8D7',
  Sports: '#F45B56',
};
const markerPositions: { top: DimensionValue; left: DimensionValue }[] = [
  { top: '59%', left: '29%' },
  { top: '47%', left: '66%' },
  { top: '67%', left: '75%' },
];

const MapArtwork = () => (
  <Svg
    pointerEvents="none"
    style={StyleSheet.absoluteFill}
    viewBox="0 0 375 812"
    preserveAspectRatio="xMidYMid slice"
  >
    <Rect width="375" height="812" fill="#F4F4F4" />
    <Path d="M288 812C274 749 286 713 340 681L375 662V812Z" fill="#ECECEC" />
    <Path
      d="M-20 177L79 167 115 189 181 170 235 194 290 174 396 196M-20 300L57 283 102 306 168 292 211 313 273 284 398 310M-18 417L59 396 110 420 166 398 230 423 292 399 396 429M-20 545L70 521 119 548 183 525 241 548 301 522 398 552M-19 671L61 645 122 671 185 649 244 674 308 649 396 680"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="8"
    />
    <Path
      d="M27-20L49 75 37 153 65 235 48 316 73 392 52 480 78 568 58 652 83 830M116-20L98 83 124 157 105 239 132 318 111 403 137 483 118 568 145 653 126 830M209-20L190 73 216 160 193 244 224 326 201 408 232 492 208 575 236 661 218 830M304-20L283 72 310 159 287 245 318 327 297 409 330 494 305 578 335 659 321 830"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="7"
    />
    <Path
      d="M-12 234C37 229 67 219 100 233S157 263 196 248 264 221 321 240 370 259 389 254M-10 355C37 340 63 348 101 361S160 381 201 362 271 339 309 361 358 383 389 375M-15 477C28 466 70 452 106 473S165 502 207 485 269 454 310 476 359 501 390 488M-12 606C28 593 75 582 110 601S165 631 206 612 265 583 308 605 355 628 392 615"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="4"
    />
    <Path
      d="M0 113L375 87M0 744L375 724M-8 39L383 18"
      fill="none"
      stroke="#EEEEEE"
      strokeWidth="2"
    />
    <SvgText x="238" y="338" fill="#A4A4AA" fontSize="12" fontWeight="700">
      NORTHEAST
    </SvgText>
    <SvgText x="254" y="354" fill="#A4A4AA" fontSize="12" fontWeight="700">
      BELLEVUE
    </SvgText>
    <SvgText
      x="96"
      y="289"
      fill="#A8A8AE"
      fontSize="9"
      transform="rotate(-75 96 289)"
    >
      164th Ave NE
    </SvgText>
    <SvgText
      x="220"
      y="537"
      fill="#A8A8AE"
      fontSize="9"
      transform="rotate(22 220 537)"
    >
      Northup Way
    </SvgText>
    <SvgText x="159" y="737" fill="#A8A8AE" fontSize="9">
      NE 8th St
    </SvgText>
  </Svg>
);

const MapViewScreen = () => {
  const { events } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<MapRoute, 'MapView' | 'Map'>>();
  const { params = {} } = route;
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedEventId, setSelectedEventId] = useState(
    params.event?.id ?? events[0]?.id,
  );
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const filters = params.filters;
  const searchTerm = query.trim().toLowerCase();

  const visibleEvents = useMemo(
    () =>
      events.filter((event) => {
        const price = Number.parseFloat(event.price.replace(/[^\d.]/g, ''));
        const matchesCategory =
          selectedCategory === 'All' || event.category === selectedCategory;
        const matchesSearch =
          searchTerm.length === 0 ||
          `${event.title} ${event.location} ${event.category}`
            .toLowerCase()
            .includes(searchTerm);
        const matchesFilters =
          (!filters?.categories.length ||
            filters.categories.includes(event.category)) &&
          (!filters || price >= filters.minPrice) &&
          (!filters || price <= filters.maxPrice) &&
          matchesEventDate(event.localDate, filters?.date) &&
        (!filters?.location ||
            event.location.toLowerCase().includes(filters.location.toLowerCase()));

        return matchesCategory && matchesSearch && matchesFilters;
      }),
    [events, filters, searchTerm, selectedCategory],
  );
  const selectedEvent =
    visibleEvents.find((event) => event.id === selectedEventId) ??
    visibleEvents[0];
  const categoryNames = ['All', ...new Set(events.map((event) => event.category))];

  const toggleSaved = (eventId: string) => {
    setSavedIds((current) =>
      current.includes(eventId)
        ? current.filter((id) => id !== eventId)
        : [...current, eventId],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <MapArtwork />

        <View style={styles.topControls}>
          <View style={styles.searchBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Feather name="arrow-left" size={20} color={colors.text} />
            </Pressable>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Find for food or restaurant..."
              placeholderTextColor="#A4A6B2"
              returnKeyType="search"
              style={styles.searchInput}
              accessibilityLabel="Find events on map"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Center map"
            onPress={() => setSelectedEventId(params.event?.id ?? events[0]?.id)}
            style={styles.locateButton}
          >
            <Feather name="crosshair" size={21} color={colors.primary} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categories}
          contentContainerStyle={styles.categoryList}
        >
          {categoryNames.map((category) => {
            const isSelected = selectedCategory === category;
            const icon =
              category === 'Music'
                ? 'music'
                : category === 'Food'
                  ? 'coffee'
                  : category === 'Art'
                    ? 'edit-3'
                    : category === 'Sports'
                      ? 'activity'
                      : 'grid';
            const tint = categoryColors[category] ?? colors.primary;

            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedCategory(category)}
                style={styles.categoryPill}
              >
                <Feather
                  name={icon}
                  size={17}
                  color={isSelected ? colors.white : tint}
                />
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

        {visibleEvents.map((event, index) => {
          const position = markerPositions[index % markerPositions.length];
          const tint = categoryColors[event.category] ?? colors.primary;

          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityLabel={`Show ${event.title}`}
              onPress={() => setSelectedEventId(event.id)}
              style={[
                styles.marker,
                { top: position.top, left: position.left },
                selectedEvent?.id === event.id && styles.markerSelected,
              ]}
            >
              <View style={[styles.markerIcon, { backgroundColor: tint }]}>
                <Feather
                  name={
                    event.category === 'Music'
                      ? 'music'
                      : event.category === 'Food'
                        ? 'coffee'
                        : 'aperture'
                  }
                  size={18}
                  color={colors.white}
                />
              </View>
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter map events"
          onPress={() =>
            navigation.navigate('Filter', {
              returnTo: route.name === 'Map' ? 'MapTab' : 'MapView',
              filters,
            })
          }
          style={styles.mapFilterButton}
        >
          <Feather name="sliders" size={19} color={colors.white} />
        </Pressable>

        {selectedEvent ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={327}
            decelerationRate="fast"
            style={styles.eventCarousel}
            contentContainerStyle={styles.eventCards}
          >
            {visibleEvents.map((event) => {
              const isSaved = savedIds.includes(event.id);

              return (
                <Pressable
                  key={event.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${event.title}`}
                  onPress={() => navigation.navigate('EventDetails', { event })}
                  style={styles.eventCard}
                >
                  <EventImageBackground
                    event={event}
                    style={styles.eventImage}
                    imageStyle={styles.eventImageCorners}
                  />
                  <View style={styles.eventInfo}>
                    <Text style={styles.eventDate}>{event.date}</Text>
                    <Text style={styles.eventTitle} numberOfLines={2}>
                      {event.title}
                    </Text>
                    <View style={styles.eventLocation}>
                      <Feather name="map-pin" size={13} color="#A1A3B0" />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {event.location}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isSaved
                        ? `Remove ${event.title} from saved events`
                        : `Save ${event.title}`
                    }
                    onPress={(pressEvent) => {
                      pressEvent.stopPropagation();
                      toggleSaved(event.id);
                    }}
                    style={styles.bookmarkButton}
                  >
                    <Feather
                      name="bookmark"
                      size={17}
                      color={isSaved ? colors.primary : '#E25B63'}
                    />
                  </Pressable>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No events on the map</Text>
            <Text style={styles.emptyMessage}>
              Try a different category or search.
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  topControls: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 24,
    marginTop: 10,
  },
  searchBar: {
    height: 51,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#D3D1D8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 3,
  },
  backButton: {
    width: 22,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  locateButton: {
    width: 51,
    height: 51,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  categories: {
    flexGrow: 0,
  },
  categoryList: {
    gap: 10,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
  },
  categoryPill: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    borderRadius: 24,
    backgroundColor: colors.white,
    shadowColor: '#ADAFBB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  categoryText: {
    color: '#8A8D9F',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  categoryTextSelected: {
    color: colors.white,
  },
  marker: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -22,
    marginTop: -22,
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#494283',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
  markerSelected: {
    borderWidth: 2,
    borderColor: colors.white,
  },
  markerIcon: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  mapFilterButton: {
    position: 'absolute',
    right: 24,
    bottom: 178,
    zIndex: 1,
    width: 51,
    height: 51,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: colors.primary,
    shadowColor: '#494283',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 9,
    elevation: 4,
  },
  eventCarousel: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
  },
  eventCards: {
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 9,
  },
  eventCard: {
    width: 327,
    height: 106,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 9,
    borderRadius: 16,
    backgroundColor: colors.white,
    shadowColor: '#493E83',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 5,
  },
  eventImage: {
    width: 79,
    height: 84,
    backgroundColor: '#FFDDBE',
  },
  eventImageCorners: {
    borderRadius: 10,
  },
  eventInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  eventDate: {
    color: colors.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginBottom: 4,
  },
  eventTitle: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 17,
  },
  eventLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  locationText: {
    flex: 1,
    color: '#747688',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
  },
  bookmarkButton: {
    alignSelf: 'flex-start',
    padding: 2,
  },
  emptyCard: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 18,
    padding: 22,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
  },
  emptyMessage: {
    color: '#747688',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginTop: 5,
  },
});

export default MapViewScreen;
