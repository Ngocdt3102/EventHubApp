import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  GestureResponderEvent,
} from 'react-native';
import {
  NavigationProp,
  ParamListBase,
  RouteProp,
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { EventDateFilter, EventFilters } from '../../types/EventFilters';
import { isDateKey } from '../../data/eventDates';

type FilterRouteParams = {
  Filter: {
    returnTo: 'SearchScreen' | 'SeeAllEvents' | 'MapView' | 'MapTab';
    filters?: EventFilters;
  };
};

const categories = [
  { label: 'Sports', icon: 'activity' },
  { label: 'Music', icon: 'music' },
  { label: 'Art', icon: 'edit-3' },
  { label: 'Food', icon: 'coffee' },
  { label: 'Travel', icon: 'map' },
] as const;
const dateChoices = ['Today', 'Tomorrow', 'This week'] as const;
const locations = ['New York, USA', 'Ho Chi Minh City', 'All locations'];

const FilterScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<FilterRouteParams, 'Filter'>>();
  const [selectedCategories, setSelectedCategories] = useState(
    params.filters?.categories ?? [],
  );
  const [selectedDate, setSelectedDate] = useState<EventDateFilter | undefined>(params.filters?.date);
  const [showExactDate, setShowExactDate] = useState(typeof params.filters?.date === 'object');
  const [exactDate, setExactDate] = useState(typeof params.filters?.date === 'object' ? params.filters.date.exact : '');
  const [dateError, setDateError] = useState('');
  const [location, setLocation] = useState(
    params.filters?.location || locations[0],
  );
  const [locationSelected, setLocationSelected] = useState(
    Boolean(params.filters?.location),
  );
  const [minPrice, setMinPrice] = useState(params.filters?.minPrice ?? 0);
  const [maxPrice, setMaxPrice] = useState(params.filters?.maxPrice ?? 200);
  const [trackWidth, setTrackWidth] = useState(0);

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((value) => value !== category)
        : [...current, category],
    );
  };

  const selectLocation = () => {
    setLocationSelected(true);
    setLocation((current) => {
      const currentIndex = locations.indexOf(current);
      return locations[(currentIndex + 1) % locations.length];
    });
  };

  const selectPriceFromTrack = (event: GestureResponderEvent) => {
    if (trackWidth <= 0) return;
    const position = Math.max(
      0,
      Math.min(trackWidth, event.nativeEvent.locationX),
    );
    const value = Math.round((position / trackWidth) * 200 / 5) * 5;

    if (Math.abs(value - minPrice) < Math.abs(value - maxPrice)) {
      setMinPrice(Math.min(value, maxPrice - 5));
    } else {
      setMaxPrice(Math.max(value, minPrice + 5));
    }
  };

  const reset = () => {
    setSelectedCategories([]);
    setSelectedDate(undefined);
    setShowExactDate(false);
    setExactDate('');
    setDateError('');
    setLocation(locations[0]);
    setLocationSelected(false);
    setMinPrice(0);
    setMaxPrice(200);
  };

  const apply = () => {
    const date = exactDate.trim();
    if (showExactDate && !isDateKey(date)) {
      setDateError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }

    const filters: EventFilters = {
      categories: selectedCategories,
      date: showExactDate ? { exact: date } : selectedDate,
      minPrice,
      maxPrice,
      location: locationSelected && location !== 'All locations' ? location : '',
    };

    if (params.returnTo === 'MapTab') {
      navigation.dispatch(StackActions.popTo('Main', { screen: 'Map', params: { filters } }, { merge: true }));
      return;
    }
    navigation.dispatch(StackActions.popTo(params.returnTo, { filters }, { merge: true }));
  };

  return (
    <SafeAreaView style={styles.overlay}>
      <StatusBar style="light" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close filters"
        onPress={() => navigation.goBack()}
        style={styles.backdrop}
      />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Filter</Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map(({ label, icon }) => {
              const isSelected = selectedCategories.includes(label);

              return (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => toggleCategory(label)}
                  style={styles.categoryItem}
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      isSelected && styles.categoryIconSelected,
                    ]}
                  >
                    <Feather
                      name={icon}
                      size={24}
                      color={isSelected ? colors.white : '#B8B8B8'}
                    />
                  </View>
                  <Text style={styles.categoryLabel}>{label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.sectionTitle}>Time &amp; Date</Text>
          <View style={styles.dateChoices}>
            {dateChoices.map((date) => {
              const isSelected = !showExactDate && selectedDate === date;

              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    setShowExactDate(false);
                    setDateError('');
                    setSelectedDate(isSelected ? undefined : date);
                  }}
                  style={[styles.dateButton, isSelected && styles.dateSelected]}
                >
                  <Text
                    style={[
                      styles.dateText,
                      isSelected && styles.dateTextSelected,
                    ]}
                  >
                    {date}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showExactDate }}
            onPress={() => {
              setShowExactDate(!showExactDate);
              setSelectedDate(undefined);
              setDateError('');
            }}
            style={styles.calendarButton}
          >
            <Feather name="calendar" size={20} color={colors.primary} />
            <Text style={styles.calendarText}>Choose a specific date</Text>
            <Feather name="chevron-right" size={19} color={colors.primary} />
          </Pressable>

          {showExactDate ? (
            <View>
              <TextInput
                accessibilityLabel="Specific date"
                placeholder="YYYY-MM-DD"
                style={styles.exactDate}
                value={exactDate}
                onChangeText={setExactDate}
                maxLength={10}
              />
              {dateError ? <Text accessibilityRole="alert" style={styles.dateError}>{dateError}</Text> : null}
            </View>
          ) : null}
          <Text style={[styles.sectionTitle, styles.locationHeading]}>
            Location
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Change location, currently ${location}`}
            onPress={selectLocation}
            style={styles.locationButton}
          >
            <View style={styles.locationIcon}>
              <Feather name="map-pin" size={18} color={colors.primary} />
            </View>
            <Text style={styles.locationText} numberOfLines={1}>
              {location}
            </Text>
            <Feather name="chevron-right" size={19} color={colors.primary} />
          </Pressable>

          <View style={styles.priceHeading}>
            <Text style={styles.sectionTitle}>Select price range</Text>
            <Text style={styles.priceValue}>
              ${minPrice}-${maxPrice}
            </Text>
          </View>
          <View
            accessibilityRole="adjustable"
            accessibilityLabel="Price range"
            accessibilityValue={{
              min: 0,
              max: 200,
              now: maxPrice,
              text: `$${minPrice} to $${maxPrice}`,
            }}
            onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
            onStartShouldSetResponder={() => true}
            onResponderGrant={selectPriceFromTrack}
            onResponderMove={selectPriceFromTrack}
            style={styles.priceTrack}
          >
            <View style={styles.histogram}>
              {[19, 51, 38, 29, 25, 29, 38, 34, 29, 38].map(
                (height, index) => (
                  <View
                    key={index}
                    style={[styles.bar, { height }]}
                  />
                ),
              )}
            </View>
            <View style={styles.trackBase} />
            <View
              style={[
                styles.trackSelected,
                {
                  left: `${(minPrice / 200) * 100}%`,
                  width: `${((maxPrice - minPrice) / 200) * 100}%`,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.rangeHandle,
                { left: `${(minPrice / 200) * 100}%` },
              ]}
            >
              <Feather name="arrow-left" size={10} color={colors.text} />
              <Feather name="arrow-right" size={10} color={colors.text} />
            </View>
            <View
              pointerEvents="none"
              style={[
                styles.rangeHandle,
                { left: `${(maxPrice / 200) * 100}%` },
              ]}
            >
              <Feather name="arrow-left" size={10} color={colors.text} />
              <Feather name="arrow-right" size={10} color={colors.text} />
            </View>
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={reset}
            style={styles.resetButton}
          >
            <Text style={styles.resetText}>RESET</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={apply}
            style={styles.applyButton}
          >
            <Text style={styles.applyText}>APPLY</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(6,5,24,0.94)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    height: '91%',
    paddingTop: 10,
    paddingHorizontal: 20,
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    backgroundColor: colors.white,
  },
  handle: {
    alignSelf: 'center',
    width: 25,
    height: 5,
    marginBottom: 15,
    borderRadius: 3,
    backgroundColor: '#D6D6D6',
  },
  title: {
    color: '#000000',
    fontFamily: fontFamilies.regular,
    fontSize: 24,
    marginBottom: 21,
  },
  content: {
    paddingBottom: 14,
  },
  categoryList: {
    gap: 16,
    paddingBottom: 27,
  },
  categoryItem: {
    width: 63,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 63,
    height: 63,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 32,
    backgroundColor: colors.white,
  },
  categoryIconSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  categoryLabel: {
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    marginTop: 9,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
  },
  dateChoices: {
    flexDirection: 'row',
    gap: 11,
    marginTop: 16,
  },
  dateButton: {
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 11,
  },
  dateSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  dateText: {
    color: '#8C8C8C',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  dateTextSelected: {
    color: colors.white,
  },
  exactDate: { marginTop: 10, padding: 12, borderWidth: 1, borderColor: '#E8E8EF', borderRadius: 10 },
  dateError: { color: '#A32030', marginTop: 6 },
  calendarButton: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    alignSelf: 'flex-start',
    marginTop: 13,
    paddingHorizontal: 13,
    paddingRight: 15,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 11,
  },
  calendarText: {
    color: '#888888',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  locationHeading: {
    marginTop: 29,
    marginBottom: 17,
  },
  locationButton: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 15,
  },
  locationIcon: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#EEF0FF',
  },
  locationText: {
    flex: 1,
    color: '#141736',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
  },
  priceHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  priceValue: {
    color: colors.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
  },
  priceTrack: {
    height: 95,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  histogram: {
    position: 'absolute',
    right: '27%',
    bottom: 17,
    left: '25%',
    height: 54,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bar: {
    flex: 1,
    maxHeight: 51,
    marginHorizontal: 1,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: '#E7E7E7',
  },
  trackBase: {
    height: 2,
    marginBottom: 29,
    backgroundColor: '#D9D9D9',
  },
  trackSelected: {
    position: 'absolute',
    bottom: 29,
    height: 3,
    backgroundColor: colors.primary,
  },
  rangeHandle: {
    position: 'absolute',
    bottom: 11,
    width: 35,
    height: 35,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -17,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 9,
    backgroundColor: colors.white,
  },
  actions: {
    flexDirection: 'row',
    gap: 19,
    paddingBottom: 12,
    paddingTop: 8,
  },
  resetButton: {
    width: '40%',
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 14,
  },
  resetText: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    letterSpacing: 1,
  },
  applyButton: {
    flex: 1,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  applyText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    letterSpacing: 1,
  },
});

export default FilterScreen;
