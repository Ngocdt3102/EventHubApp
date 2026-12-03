import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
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

type ShareEventRoute = {
  ShareEvent: {
    event: EventData;
  };
};

const shareOptions = [
  { id: 'copy', label: 'Copy Link', icon: 'link' },
  { id: 'whatsapp', label: 'WhatsApp', icon: 'message-circle' },
  { id: 'facebook', label: 'Facebook', icon: 'facebook' },
  { id: 'messenger', label: 'Messenger', icon: 'message-square' },
  { id: 'twitter', label: 'Twitter', icon: 'twitter' },
  { id: 'instagram', label: 'Instagram', icon: 'instagram' },
  { id: 'skype', label: 'Skype', icon: 'phone' },
  { id: 'message', label: 'Message', icon: 'send' },
];

const ShareEventScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<ShareEventRoute, 'ShareEvent'>>();
  const { event } = params;
  const [selectedOption, setSelectedOption] = useState('copy');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const shareUrl = useMemo(
    () => `https://eventhub.app/events/${encodeURIComponent(event.id)}`,
    [event.id],
  );

  const shareEvent = async () => {
    try {
      const result = await Share.share({
        message: `${event.title}\n${event.date}\n${event.location}\n${shareUrl}`,
        url: shareUrl,
        title: event.title,
      });

      if (result.action === Share.sharedAction) {
        navigation.goBack();
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Please try sharing again.';
      Alert.alert('Unable to share event', message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.backgroundContent}
        >
          <EventImageBackground
            event={event}
            style={styles.hero}
            imageStyle={styles.heroImage}
          >
            <View style={styles.heroOverlay} />
            <View style={styles.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={() => navigation.goBack()}
                style={styles.headerButton}
              >
                <Feather name="arrow-left" size={21} color={colors.text} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isBookmarked ? 'Remove bookmark' : 'Bookmark event'
                }
                onPress={() => setIsBookmarked((value) => !value)}
                style={styles.headerButton}
              >
                <Feather
                  name="bookmark"
                  size={18}
                  color={isBookmarked ? colors.primary : colors.text}
                />
              </Pressable>
            </View>
          </EventImageBackground>

          <Text style={styles.eventTitle}>{event.title}</Text>
          <View style={styles.attendeesCard}>
            <View style={styles.attendeeFaces}>
              <View style={[styles.attendeeDot, styles.attendeeDotOne]} />
              <View style={[styles.attendeeDot, styles.attendeeDotTwo]} />
              <View style={[styles.attendeeDot, styles.attendeeDotThree]} />
            </View>
            <Text style={styles.attendeeText}>+20 Going</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>On Live</Text>
            </View>
          </View>

          <View style={styles.eventDetails}>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Feather name="calendar" size={19} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.detailTitle}>{event.date}</Text>
                <Text style={styles.detailCaption}>Date and time</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Feather name="map-pin" size={19} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.detailTitle}>{event.location}</Text>
                <Text style={styles.detailCaption}>Event location</Text>
              </View>
            </View>
            <Text style={styles.aboutTitle}>Popular</Text>
            <Text style={styles.aboutText}>
              Join your friends for {event.title}, a memorable event with great
              music, a welcoming atmosphere, and plenty to enjoy together.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.shareSheet}>
          <View style={styles.grabber} />
          <Text style={styles.sheetTitle}>Share with friends</Text>
          <View style={styles.optionGrid}>
            {shareOptions.map((option) => {
              const isSelected = selectedOption === option.id;

              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelectedOption(option.id)}
                  style={styles.shareOption}
                >
                  <View
                    style={[
                      styles.shareIcon,
                      isSelected && styles.shareIconSelected,
                    ]}
                  >
                    <Feather
                      name={option.icon}
                      size={20}
                      color={isSelected ? colors.white : '#4C4D5C'}
                    />
                  </View>
                  <Text style={styles.shareLabel}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={shareEvent}
            style={styles.continueButton}
          >
            <Text style={styles.continueText}>Continue</Text>
            <Feather name="arrow-right" size={18} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F7FA',
  },
  screen: {
    flex: 1,
    backgroundColor: '#F7F7FA',
  },
  backgroundContent: {
    paddingBottom: 365,
  },
  hero: {
    height: 220,
  },
  heroImage: {
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20,18,38,0.2)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 7,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.white,
  },
  eventTitle: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    lineHeight: 32,
    marginHorizontal: 24,
    marginTop: 20,
  },
  attendeesCard: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginHorizontal: 40,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: colors.white,
    shadowColor: '#282847',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  attendeeFaces: {
    flexDirection: 'row',
    width: 82,
  },
  attendeeDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.white,
  },
  attendeeDotOne: {
    backgroundColor: '#E8B79E',
  },
  attendeeDotTwo: {
    marginLeft: -11,
    backgroundColor: '#7E97B7',
  },
  attendeeDotThree: {
    marginLeft: -11,
    backgroundColor: '#E6C45B',
  },
  attendeeText: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
  },
  liveBadge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: '#F0F1FF',
  },
  liveText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
  eventDetails: {
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  detailIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#F0F1FF',
    marginRight: 14,
  },
  detailTitle: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
  },
  detailCaption: {
    color: '#9292A0',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginTop: 4,
  },
  aboutTitle: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 17,
    marginTop: 9,
    marginBottom: 7,
  },
  aboutText: {
    color: '#747482',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 21,
  },
  shareSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 359,
    paddingHorizontal: 24,
    paddingBottom: 23,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    backgroundColor: colors.white,
    shadowColor: '#19192E',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  grabber: {
    width: 26,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    backgroundColor: '#E4E4EA',
    marginTop: 8,
  },
  sheetTitle: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 22,
    marginTop: 21,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 20,
  },
  shareOption: {
    width: '25%',
    alignItems: 'center',
  },
  shareIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F2F2F6',
  },
  shareIconSelected: {
    backgroundColor: colors.primary,
  },
  shareLabel: {
    color: '#50515F',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    marginTop: 7,
  },
  continueButton: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 'auto',
    borderRadius: 13,
    backgroundColor: colors.primary,
  },
  continueText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
  },
});

export default ShareEventScreen;
