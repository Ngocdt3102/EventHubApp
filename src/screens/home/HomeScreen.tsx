import React, { useMemo, useState } from 'react';
import {
  ImageBackground,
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
  useNavigation,
} from '@react-navigation/native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { events } from '../../data/events';

const categories = ['All', 'Music', 'Food', 'Art', 'Sports', 'Technology'];

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const insets = useSafeAreaInsets();

  const visibleEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory;
      const matchesSearch =
        query.length === 0 ||
        `${event.title} ${event.location} ${event.category}`
          .toLowerCase()
          .includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const toggleFavorite = (eventId: string) => {
    setFavoriteIds((currentIds) =>
      currentIds.includes(eventId)
        ? currentIds.filter((id) => id !== eventId)
        : [...currentIds, eventId],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.welcomeInfo}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open menu"
                  onPress={() => navigation.navigate('Menu')}
                  style={styles.menuButton}
                >
                  <Feather name="menu" size={22} color={colors.white} />
                </Pressable>
                <View>
                  <Text style={styles.greeting}>Hello, Ngoc</Text>
                  <View style={styles.locationRow}>
                    <Feather name="map-pin" size={13} color="#E4E7FF" />
                    <Text style={styles.locationLabel}>Ho Chi Minh City</Text>
                    <Feather name="chevron-down" size={14} color="#E4E7FF" />
                  </View>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                onPress={() => navigation.navigate('Notifications')}
                style={styles.notificationButton}
              >
                <Feather name="bell" size={19} color={colors.white} />
                <View style={styles.notificationDot} />
              </Pressable>
            </View>

            <View style={styles.searchBar}>
              <Feather name="search" size={19} color="#8D91A7" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                onFocus={() => navigation.navigate('SearchScreen', { query: search })}
                placeholder="Search events"
                placeholderTextColor="#A0A3B1"
                returnKeyType="search"
                style={styles.searchInput}
                accessibilityLabel="Search events"
              />
              <View style={styles.searchDivider} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Filter events"
                onPress={() =>
                  navigation.navigate('Filter', { returnTo: 'SeeAllEvents' })
                }
                style={styles.filterButton}
              >
                <Feather name="sliders" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('SearchScreen', { query: '' })}
              >
                <Text style={styles.seeAllText}>See all</Text>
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
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Upcoming Events</Text>
                <Text style={styles.sectionSubtitle}>
                  Find something you love
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('SeeAllEvents')}
              >
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>

            {visibleEvents.length > 0 ? (
              visibleEvents.map((event) => {
                const isFavorite = favoriteIds.includes(event.id);

                return (
                  <Pressable
                    key={event.id}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${event.title}`}
                    onPress={() => navigation.navigate('EventDetails', { event })}
                    style={styles.eventCard}
                  >
                    <ImageBackground
                      source={{ uri: event.image }}
                      style={styles.eventImage}
                      imageStyle={styles.eventImageCorners}
                    >
                      <View style={styles.imageScrim} />
                      <View style={styles.eventDateBadge}>
                        <Text style={styles.eventDateMonth}>DEC</Text>
                        <Text style={styles.eventDateDay}>{event.day}</Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          isFavorite
                            ? `Remove ${event.title} from favorites`
                            : `Add ${event.title} to favorites`
                        }
                        onPress={(pressEvent) => {
                          pressEvent.stopPropagation();
                          toggleFavorite(event.id);
                        }}
                        style={styles.favoriteButton}
                      >
                        <Feather
                          name="heart"
                          size={18}
                          color={isFavorite ? '#FF5A7A' : colors.text}
                        />
                      </Pressable>
                      <View style={styles.imageCaption}>
                        <Text style={styles.eventCategory}>{event.category}</Text>
                      </View>
                    </ImageBackground>

                    <View style={styles.eventInfo}>
                      <View style={styles.eventTitleRow}>
                        <Text style={styles.eventTitle} numberOfLines={2}>
                          {event.title}
                        </Text>
                        <Text style={styles.eventPrice}>{event.price}</Text>
                      </View>
                      <View style={styles.eventMetaRow}>
                        <Feather
                          name="calendar"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={styles.eventMetaText}>{event.date}</Text>
                      </View>
                      <View style={styles.eventMetaRow}>
                        <Feather
                          name="map-pin"
                          size={14}
                          color={colors.primary}
                        />
                        <Text style={styles.eventMetaText} numberOfLines={1}>
                          {event.location}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.emptyState}>
                <Feather name="calendar" size={28} color="#A0A3B1" />
                <Text style={styles.emptyTitle}>No events found</Text>
                <Text style={styles.emptyMessage}>
                  Try another category or search term.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={[styles.tabBar, { paddingBottom: insets.bottom + 5 }]}>
          <View style={styles.tabItem}>
            <Feather name="home" size={21} color={colors.primary} />
            <Text style={styles.activeTabLabel}>Home</Text>
          </View>
          <View style={styles.tabItem}>
            <Feather name="compass" size={21} color="#9B9BA8" />
            <Text style={styles.tabLabel}>Explore</Text>
          </View>
          <View style={styles.tabItem}>
            <Feather name="ticket" size={21} color="#9B9BA8" />
            <Text style={styles.tabLabel}>Tickets</Text>
          </View>
          <View style={styles.tabItem}>
            <Feather name="user" size={21} color="#9B9BA8" />
            <Text style={styles.tabLabel}>Profile</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  screen: {
    flex: 1,
    backgroundColor: '#F8F8FC',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 22,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 21,
  },
  welcomeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  menuButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  greeting: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 21,
    letterSpacing: 0.1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  locationLabel: {
    color: '#E4E7FF',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
  },
  notificationButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF8A65',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  searchBar: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 15,
    paddingLeft: 16,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    paddingHorizontal: 11,
    paddingVertical: 0,
  },
  searchDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#ECECF1',
  },
  filterButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginTop: 24,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 22,
    marginBottom: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 18,
  },
  sectionSubtitle: {
    color: '#8D8D9A',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    marginTop: 3,
  },
  seeAllText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
  },
  categoryList: {
    paddingHorizontal: 22,
    gap: 10,
  },
  categoryChip: {
    height: 38,
    justifyContent: 'center',
    paddingHorizontal: 17,
    borderRadius: 13,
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
    fontSize: 12,
  },
  categoryTextSelected: {
    color: colors.white,
  },
  eventCard: {
    marginHorizontal: 22,
    marginBottom: 16,
    backgroundColor: colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F0F4',
    shadowColor: '#2C2850',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  eventImage: {
    height: 165,
    justifyContent: 'space-between',
  },
  eventImageCorners: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  imageScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 18, 38, 0.08)',
  },
  eventDateBadge: {
    position: 'absolute',
    top: 13,
    left: 13,
    width: 46,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  eventDateMonth: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  eventDateDay: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    marginTop: 1,
  },
  favoriteButton: {
    position: 'absolute',
    top: 13,
    right: 13,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.white,
  },
  imageCaption: {
    position: 'absolute',
    bottom: 12,
    left: 13,
    backgroundColor: 'rgba(18,13,38,0.52)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  eventCategory: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
  },
  eventInfo: {
    paddingHorizontal: 15,
    paddingTop: 13,
    paddingBottom: 15,
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 11,
  },
  eventTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    lineHeight: 21,
  },
  eventPrice: {
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    marginTop: 2,
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  eventMetaText: {
    flexShrink: 1,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 22,
    padding: 28,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    marginTop: 12,
  },
  emptyMessage: {
    color: '#8D8D9A',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    marginTop: 5,
  },
  tabBar: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F4',
    paddingTop: 7,
    paddingBottom: 5,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 58,
  },
  activeTabLabel: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
  },
  tabLabel: {
    color: '#9B9BA8',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
  },
});

export default HomeScreen;
