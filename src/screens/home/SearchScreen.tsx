import React, { useMemo, useState } from 'react';
import {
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
import EventImageBackground from '../../components/EventImageBackground';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { useAuthSession } from '../../auth/AuthSession';
import { matchesEventDate } from '../../data/eventDates';
import { EventFilters } from '../../types/EventFilters';

type SearchRoute = {
  SearchScreen: {
    query?: string;
    filters?: EventFilters;
  };
};

const categories = ['All', 'Music', 'Food', 'Art', 'Sports', 'Technology'];

const SearchScreen = () => {
  const { events } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<SearchRoute, 'SearchScreen'>>();
  const [query, setQuery] = useState(params.query ?? '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const filters = params.filters;

  const results = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory;
      const eventPrice = Number.parseFloat(event.price.replace(/[^\d.]/g, ''));
      const matchesFilters =
        (!filters?.categories.length ||
          filters.categories.includes(event.category)) &&
        (!filters || eventPrice >= filters.minPrice) &&
        (!filters || eventPrice <= filters.maxPrice) &&
        matchesEventDate(event.localDate, filters?.date) &&
        (!filters?.location ||
          event.location.toLowerCase().includes(filters.location.toLowerCase()));
      const matchesQuery =
        searchTerm.length === 0 ||
        `${event.title} ${event.location} ${event.category}`
          .toLowerCase()
          .includes(searchTerm);

      return matchesCategory && matchesFilters && matchesQuery;
    });
  }, [events, filters, query, selectedCategory]);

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
          <Text style={styles.headerTitle}>Search</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.searchBar}>
          <Feather name="search" size={19} color="#8D91A7" />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search events"
            placeholderTextColor="#A0A3B1"
            returnKeyType="search"
            style={styles.searchInput}
            accessibilityLabel="Search events"
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              style={styles.clearButton}
            >
              <Feather name="x" size={17} color="#8D91A7" />
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter events"
            onPress={() =>
              navigation.navigate('Filter', {
                returnTo: 'SearchScreen',
                filters,
              })
            }
            style={styles.filterButton}
          >
            <Feather name="sliders" size={18} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Categories</Text>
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

        <View style={styles.resultsHeader}>
          <Text style={styles.sectionTitle}>Results</Text>
          <Text style={styles.resultCount}>{results.length} events</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.resultsList}
        >
          {results.length > 0 ? (
            results.map((event) => (
              <Pressable
                key={event.id}
                accessibilityRole="button"
                accessibilityLabel={`View ${event.title}`}
                onPress={() => navigation.navigate('EventDetails', { event })}
                style={({ pressed }) => [
                  styles.resultCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <EventImageBackground
                  event={event}
                  style={styles.resultImage}
                  imageStyle={styles.resultImageCorners}
                >
                  <View style={styles.resultCategory}>
                    <Text style={styles.resultCategoryText}>
                      {event.category}
                    </Text>
                  </View>
                </EventImageBackground>
                <View style={styles.resultInfo}>
                  <Text style={styles.resultTitle} numberOfLines={2}>
                    {event.title}
                  </Text>
                  <View style={styles.metaRow}>
                    <Feather name="calendar" size={13} color={colors.primary} />
                    <Text style={styles.metaText}>{event.date}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Feather name="map-pin" size={13} color={colors.primary} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {event.location}
                    </Text>
                  </View>
                </View>
                <Text style={styles.price}>{event.price}</Text>
              </Pressable>
            ))
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Feather name="search" size={27} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No events found</Text>
              <Text style={styles.emptyMessage}>
                Try a different keyword or category.
              </Text>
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
    backgroundColor: colors.white,
  },
  screen: {
    flex: 1,
    backgroundColor: '#F8F8FC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 11,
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
  headerTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  searchBar: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 22,
    marginTop: 16,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EEEEF3',
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  clearButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#F1F1F5',
  },
  filterButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categorySection: {
    marginTop: 22,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
  },
  categoryList: {
    paddingHorizontal: 22,
    paddingTop: 12,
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
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 22,
    marginTop: 25,
    marginBottom: 13,
  },
  resultCount: {
    color: '#92929E',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
  },
  resultsList: {
    paddingHorizontal: 22,
    paddingBottom: 24,
    gap: 13,
  },
  resultCard: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#F0F0F4',
  },
  cardPressed: {
    opacity: 0.84,
  },
  resultImage: {
    width: 91,
    height: 91,
    justifyContent: 'flex-end',
  },
  resultImageCorners: {
    borderRadius: 12,
  },
  resultCategory: {
    alignSelf: 'flex-start',
    margin: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: 'rgba(18,13,38,0.55)',
  },
  resultCategoryText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 8,
  },
  resultInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  resultTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    flex: 1,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 9,
  },
  price: {
    alignSelf: 'flex-start',
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 52,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 34,
    backgroundColor: '#EEF0FF',
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    marginTop: 16,
  },
  emptyMessage: {
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    marginTop: 6,
  },
});

export default SearchScreen;
