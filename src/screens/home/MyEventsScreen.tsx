import { useAuthSession } from '../../auth/AuthSession';
import { localDateKey } from '../../data/eventDates';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

const EmptyEventsIllustration = () => (
  <Svg width={202} height={202} viewBox="0 0 202 202">
    <Circle cx="101" cy="101" r="101" fill="#F4F8FC" />
    <Rect x="28" y="55" width="146" height="128" rx="13" fill="#D5DDFC" />
    <Rect x="28" y="55" width="146" height="43" rx="13" fill="#FF3157" />
    <Rect x="28" y="84" width="146" height="15" fill="#FF3157" />
    <Line
      x1="30"
      y1="96"
      x2="172"
      y2="96"
      stroke="#CB2351"
      strokeWidth="5"
    />
    <Rect x="62" y="41" width="13" height="29" rx="6.5" fill="#D9E7FF" />
    <Rect x="126" y="41" width="13" height="29" rx="6.5" fill="#D9E7FF" />
    <Rect x="65" y="40" width="8" height="26" rx="4" fill="#C5D8FF" />
    <Rect x="129" y="40" width="8" height="26" rx="4" fill="#C5D8FF" />
    {[0, 1, 2, 3, 4, 5].map((column) =>
      [0, 1, 2].map((row) => (
        <Rect
          key={`${column}-${row}`}
          x={39 + column * 20}
          y={110 + row * 22}
          width="11"
          height="11"
          rx="3"
          fill="#304B9A"
        />
      )),
    )}
    <Circle cx="145" cy="151" r="42" fill="#4BA6F5" />
    <Circle cx="145" cy="151" r="33" fill="#F5FAFF" />
    <Line
      x1="145"
      y1="131"
      x2="145"
      y2="151"
      stroke="#395EAD"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <Line
      x1="145"
      y1="151"
      x2="158"
      y2="158"
      stroke="#395EAD"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <Circle cx="145" cy="151" r="6" fill="#FFD52A" />
  </Svg>
);

const MyEventsScreen = () => {
  const { bookings, events, dataError } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [selectedTab, setSelectedTab] = useState<'upcoming' | 'past'>(
    'upcoming',
  );
  const isUpcoming = selectedTab === 'upcoming';
  const today = localDateKey(new Date());
  const tickets = bookings.flatMap(({ eventId }) => {
    const event = events.find((item) => item.id === eventId);
    return event && ((event.localDate ?? today) >= today) === isUpcoming ? [event] : [];
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={21} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Events</Text>
          <Feather name="more-vertical" size={21} color={colors.text} />
        </View>

        <View style={styles.tabs}>
          {(['upcoming', 'past'] as const).map((tab) => {
            const isSelected = selectedTab === tab;

            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedTab(tab)}
                style={[styles.tab, isSelected && styles.tabSelected]}
              >
                <Text
                  style={[styles.tabText, isSelected && styles.tabTextSelected]}
                >
                  {tab === 'upcoming' ? 'UPCOMING' : 'PAST EVENTS'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {dataError ? <Text accessibilityRole="alert" style={{ padding: 16, color: '#A32030' }}>{dataError}</Text> : null}
        {tickets.length ? (
          <ScrollView>
            {tickets.map((event) => (
              <Pressable accessibilityRole="button" key={event.id} style={{ padding: 18 }} onPress={() => navigation.navigate('EventDetails', { event })}>
                <Text style={styles.emptyTitle}>{event.title}</Text>
                <Text style={styles.emptyMessage}>{event.date} ? {event.location}</Text>
                <Text style={{ color: colors.primary }}>Reserved</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <EmptyEventsIllustration />
            <Text style={styles.emptyTitle}>{isUpcoming ? 'No Upcoming Event' : 'No Past Event'}</Text>
            <Text style={styles.emptyMessage}>Your reserved tickets will appear here.</Text>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('SeeAllEvents')}
          style={({ pressed }) => [
            styles.exploreButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.exploreText}>EXPLORE EVENTS</Text>
          <View style={styles.arrowCircle}>
            <Feather name="arrow-right" size={18} color={colors.primary} />
          </View>
        </Pressable>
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
    paddingHorizontal: 24,
    backgroundColor: colors.white,
  },
  header: {
    height: 61,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 32,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 21,
    marginLeft: 2,
  },
  tabs: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    padding: 4,
    borderRadius: 24,
    backgroundColor: '#F6F6F6',
  },
  tab: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  tabSelected: {
    backgroundColor: colors.white,
    shadowColor: '#D3D1D8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  tabText: {
    color: '#A0A0A0',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
  },
  tabTextSelected: {
    color: colors.primary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 21,
    marginTop: 27,
  },
  emptyMessage: {
    color: '#747688',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 25,
    marginTop: 12,
    textAlign: 'center',
  },
  exploreButton: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 10,
    borderRadius: 15,
    backgroundColor: colors.primary,
    shadowColor: '#6F7EC9',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 5,
  },
  exploreText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    letterSpacing: 0.8,
  },
  arrowCircle: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  buttonPressed: {
    opacity: 0.84,
  },
});

export default MyEventsScreen;
