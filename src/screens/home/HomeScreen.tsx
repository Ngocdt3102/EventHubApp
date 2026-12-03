import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import EventImageBackground from '../../components/EventImageBackground';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { eventMonthLabel } from '../../data/eventDates';
import { useAuthSession } from '../../auth/AuthSession';

const categories = [
  { name: 'Sports', color: '#EE544A', icon: 'activity' },
  { name: 'Music', color: '#F59762', icon: 'music' },
  { name: 'Food', color: '#29D697', icon: 'coffee' },
  { name: 'Art', color: '#46CDFB', icon: 'edit-3' },
] as const;

const HomeScreen = () => {
  const { events, bookmarks: favoriteIds, saveBookmark } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { width } = useWindowDimensions();
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [bookmarkError, setBookmarkError] = useState('');
  const visibleEvents = selectedCategory ? events.filter((event) => event.category === selectedCategory) : events;
  const cardWidth = Math.min(320, Math.round(width * 0.6));

  const toggleFavorite = async (id: string) => {
    setBookmarkError('');
    try { await saveBookmark(id, !favoriteIds.includes(id)); }
    catch (error) { setBookmarkError(error instanceof Error ? error.message : 'Could not save bookmark.'); }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerControls}>
            <View style={styles.headerRow}>
              <Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={() => navigation.navigate('Menu')} hitSlop={8}>
                <Feather name="menu" size={24} color={colors.white} />
              </Pressable>
              <View style={styles.location}>
                <View style={styles.inline}>
                  <Text style={styles.locationCaption}>Current Location</Text>
                  <Feather name="chevron-down" size={14} color={colors.white} />
                </View>
                <Text style={styles.locationName}>Ho Chi Minh City</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={() => navigation.navigate('Notifications')} style={styles.notification}>
                <Feather name="bell" size={18} color={colors.white} />
                <View style={styles.notificationDot} />
              </Pressable>
            </View>
            <View style={styles.searchRow}>
              <Pressable accessibilityRole="button" accessibilityLabel="Search events" onPress={() => navigation.navigate('SearchScreen', { query: '' })} style={styles.search}>
                <Feather name="search" size={22} color={colors.white} />
                <View style={styles.searchDivider} />
                <Text style={styles.searchText}>Search...</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Filter events" onPress={() => navigation.navigate('Filter', { returnTo: 'SeeAllEvents' })} style={styles.filter}>
                <View style={styles.filterIcon}><Feather name="sliders" size={12} color={colors.primary} /></View>
                <Text style={styles.filterText}>Filters</Text>
              </Pressable>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryStrip} contentContainerStyle={styles.categoryList}>
            {categories.map(({ name, color, icon }) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedCategory === name }}
                onPress={() => setSelectedCategory((current) => current === name ? undefined : name)}
                style={[styles.category, { backgroundColor: color }, selectedCategory === name && styles.categorySelected]}
              >
                <Feather name={icon} size={20} color={colors.white} />
                <Text style={styles.categoryText}>{name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHeading}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Upcoming Events</Text>
            <Pressable accessibilityRole="button" onPress={() => navigation.navigate('SeeAllEvents')} style={styles.inline}>
              <Text style={styles.seeAll}>See All</Text>
              <Feather name="chevron-right" size={16} color={colors.gray} />
            </Pressable>
          </View>
          {bookmarkError ? <Text accessibilityRole="alert">{bookmarkError}</Text> : null}
          {visibleEvents.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
              {visibleEvents.map((event) => (
                <View key={event.id} style={[styles.card, { width: cardWidth }]}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`View ${event.title}`} onPress={() => navigation.navigate('EventDetails', { event })}>
                    <EventImageBackground event={event} style={styles.eventImage} imageStyle={styles.eventImageCorners}>
                      <View style={styles.eventDate}>
                        <Text style={styles.eventDay}>{event.day}</Text>
                        <Text style={styles.eventMonth}>{eventMonthLabel(event.localDate)}</Text>
                      </View>
                    </EventImageBackground>
                    <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                    <View style={styles.eventLocation}>
                      <Feather name="map-pin" size={15} color="#747688" />
                      <Text style={styles.eventLocationText} numberOfLines={1}>{event.location}</Text>
                    </View>
                    <Text style={styles.eventPrice}>{event.price}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={favoriteIds.includes(event.id) ? `Remove ${event.title} from favorites` : `Add ${event.title} to favorites`}
                    accessibilityState={{ selected: favoriteIds.includes(event.id) }}
                    onPress={() => toggleFavorite(event.id)}
                    style={[styles.bookmark, favoriteIds.includes(event.id) && styles.bookmarked]}
                  >
                    <Feather name="bookmark" size={17} color="#F0635A" />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.eventTitle}>No events found</Text>
              <Text style={styles.seeAll}>Choose another category to explore.</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.primary },
  screen: { flex: 1, backgroundColor: colors.white },
  header: { backgroundColor: colors.primary, height: 178, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, zIndex: 1 },
  headerControls: { paddingHorizontal: 16, paddingTop: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', minHeight: 36 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { flex: 1, alignItems: 'center' },
  locationCaption: { color: colors.white2, fontFamily: fontFamilies.regular, fontSize: 12 },
  locationName: { color: colors.white, fontFamily: fontFamilies.medium, fontSize: 13 },
  notification: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#524CE0' },
  notificationDot: { position: 'absolute', top: 7, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: '#02E9FE', borderWidth: 1, borderColor: '#524CE0' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, gap: 12 },
  search: { flex: 1, minHeight: 36, flexDirection: 'row', alignItems: 'center' },
  searchDivider: { width: 1, height: 18, marginHorizontal: 12, backgroundColor: '#A29EF0' },
  searchText: { color: '#E0DCFF', fontFamily: fontFamilies.regular, fontSize: 16 },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, backgroundColor: '#5D56F3' },
  filterIcon: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#A29EF0' },
  filterText: { color: colors.white, fontFamily: fontFamilies.medium, fontSize: 13 },
  categoryStrip: { position: 'absolute', bottom: -21, left: 0, right: 0 },
  categoryList: { paddingHorizontal: 16, gap: 12 },
  category: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 999, paddingHorizontal: 18, borderWidth: 2, borderColor: 'transparent' },
  categorySelected: { borderColor: colors.text },
  categoryText: { color: colors.white, fontFamily: fontFamilies.medium, fontSize: 14 },
  body: { flex: 1 },
  bodyContent: { paddingTop: 44, paddingBottom: 24 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { color: colors.text, fontFamily: fontFamilies.bold, fontSize: 18 },
  seeAll: { color: colors.gray, fontFamily: fontFamilies.regular, fontSize: 14 },
  cards: { paddingHorizontal: 16, paddingBottom: 14, gap: 16 },
  card: { backgroundColor: colors.white, padding: 9, borderRadius: 12, boxShadow: '0px 4px 12px rgba(18, 13, 38, 0.16)', elevation: 4 },
  eventImage: { height: 138, backgroundColor: '#E7E9FC', borderRadius: 9, overflow: 'hidden' },
  eventImageCorners: { borderRadius: 9 },
  eventDate: { position: 'absolute', top: 8, left: 8, width: 44, paddingVertical: 5, borderRadius: 9, alignItems: 'center', backgroundColor: '#FFFFFFEB' },
  eventDay: { color: '#F0635A', fontFamily: fontFamilies.bold, fontSize: 17 },
  eventMonth: { color: '#F0635A', fontFamily: fontFamilies.medium, fontSize: 10 },
  bookmark: { position: 'absolute', top: 17, right: 17, width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFFEB' },
  bookmarked: { backgroundColor: '#FFE2DF' },
  eventTitle: { color: colors.text, fontFamily: fontFamilies.bold, fontSize: 17, marginTop: 11 },
  eventLocation: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 9 },
  eventLocationText: { flex: 1, color: '#747688', fontFamily: fontFamilies.regular, fontSize: 13 },
  eventPrice: { color: colors.primary, fontFamily: fontFamilies.medium, fontSize: 13, marginTop: 6 },
  empty: { paddingHorizontal: 16, gap: 8 },
});

export default HomeScreen;
