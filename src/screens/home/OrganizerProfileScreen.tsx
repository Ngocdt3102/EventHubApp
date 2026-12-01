import React, { useState } from 'react';
import {
  Alert,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';
import { EventData } from '../../types/EventData';

type ProfileTab = 'About' | 'Event' | 'Reviews';

type OrganizerEvent = {
  id: string;
  title: string;
  date: string;
  distance: string;
  image: ImageSourcePropType;
  event: EventData;
};

const organizerEvents: OrganizerEvent[] = [
  {
    id: 'smooth-jazz',
    title: 'A virtual evening of smooth jazz',
    date: '1ST MAY- SAT -2:00 PM',
    distance: '24 min',
    image: require('../../assets/images/organizer-event-jazz.png'),
    event: {
      id: 'organizer-smooth-jazz',
      category: 'Music',
      title: 'A virtual evening of smooth jazz',
      date: 'Sat, May 1 • 2:00 PM',
      day: '1',
      location: 'Ho Chi Minh City',
      price: '$25.00',
      image:
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=85',
    },
  },
  {
    id: 'mothers-day',
    title: 'Jo malone london’s mother’s day',
    date: '1ST MAY- SAT -2:00 PM',
    distance: '24 min',
    image: require('../../assets/images/organizer-event-mothers-day.png'),
    event: {
      id: 'organizer-mothers-day',
      category: 'Community',
      title: 'Jo Malone London’s Mother’s Day',
      date: 'Sat, May 1 • 2:00 PM',
      day: '1',
      location: 'Ho Chi Minh City',
      price: '$18.00',
      image:
        'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1000&q=85',
    },
  },
  {
    id: 'leadership',
    title: 'Women’s leadership conference',
    date: '1ST MAY- SAT -2:00 PM',
    distance: '24 min',
    image: require('../../assets/images/organizer-event-mothers-day.png'),
    event: {
      id: 'organizer-leadership',
      category: 'Community',
      title: 'Women’s leadership conference',
      date: 'Sat, May 1 • 2:00 PM',
      day: '1',
      location: 'Ho Chi Minh City',
      price: '$12.00',
      image:
        'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=85',
    },
  },
  {
    id: 'kids-safe',
    title: 'International kids safe',
    date: '1ST MAY- SAT -2:00 PM',
    distance: '24 min',
    image: require('../../assets/images/organizer-event-kids.png'),
    event: {
      id: 'organizer-kids-safe',
      category: 'Family',
      title: 'International Kids Safe',
      date: 'Sat, May 1 • 2:00 PM',
      day: '1',
      location: 'Ho Chi Minh City',
      price: '$15.00',
      image:
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=85',
    },
  },
  {
    id: 'gala-music',
    title: 'Gala music festival',
    date: '1ST MAY- SAT -2:00 PM',
    distance: '24 min',
    image: require('../../assets/images/organizer-event-jazz.png'),
    event: {
      id: 'organizer-gala-music',
      category: 'Music',
      title: 'Gala Music Festival',
      date: 'Sat, May 1 • 2:00 PM',
      day: '1',
      location: 'Ho Chi Minh City',
      price: '$30.00',
      image:
        'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=85',
    },
  },
];

const reviews = [
  { id: 'rocks', name: 'Rocks Velkenijen', time: '10 Feb' },
  { id: 'angelina', name: 'Angelina Zolly', time: '10 Feb' },
  { id: 'zenifero', name: 'Zenifero Bolex', time: '12 Feb' },
];

const OrganizerProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [selectedTab, setSelectedTab] = useState<ProfileTab>('Reviews');
  const [isFollowing, setIsFollowing] = useState(false);
  const [showFullAbout, setShowFullAbout] = useState(false);
  const [savedEvents, setSavedEvents] = useState<string[]>([]);

  const openMessages = () => {
    Alert.alert('Messages', 'Messaging is not available in this demo yet.');
  };

  const toggleSavedEvent = (id: string) => {
    setSavedEvents((current) =>
      current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id],
    );
  };

  const renderEvent = (item: OrganizerEvent) => (
    <View key={item.id} style={styles.eventCard}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          navigation.navigate('EventDetails', { event: item.event })
        }
        style={styles.eventMain}
      >
        <Image source={item.image} style={styles.eventImage} />
        <View style={styles.eventInfo}>
          <Text style={styles.eventDate}>{item.date}</Text>
          <Text style={styles.eventTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.eventDistance}>
            <Feather name="map-pin" size={13} color={colors.primary} />
            <Text style={styles.eventDistanceText}>{item.distance}</Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          savedEvents.includes(item.id) ? 'Remove bookmark' : 'Bookmark event'
        }
        onPress={() => toggleSavedEvent(item.id)}
        hitSlop={8}
        style={styles.bookmarkButton}
      >
        <Feather
          name="bookmark"
          size={16}
          color={savedEvents.includes(item.id) ? colors.primary : '#A6A6B2'}
        />
      </Pressable>
    </View>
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
            style={styles.headerButton}
          >
            <Feather name="arrow-left" size={21} color={colors.text} />
          </Pressable>
          <View style={styles.headerSpacer} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More organizer options"
            onPress={() =>
              Alert.alert('Organizer', 'More options are not available yet.')
            }
            style={styles.headerButton}
          >
            <Feather name="more-vertical" size={21} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Image
            source={require('../../assets/images/organizer-avatar.png')}
            style={styles.avatar}
          />
          <Text style={styles.name}>David Silbia</Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statCount}>350</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statCount}>346</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>

          <View style={styles.profileActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isFollowing }}
              onPress={() => setIsFollowing((value) => !value)}
              style={[
                styles.followButton,
                isFollowing && styles.followingButton,
              ]}
            >
              <Feather
                name={isFollowing ? 'check' : 'user-plus'}
                size={18}
                color={isFollowing ? colors.primary : colors.white}
              />
              <Text
                style={[
                  styles.followText,
                  isFollowing && styles.followingText,
                ]}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={openMessages}
              style={styles.messageButton}
            >
              <Feather name="message-circle" size={18} color={colors.primary} />
              <Text style={styles.messageText}>Messages</Text>
            </Pressable>
          </View>

          <View style={styles.tabs}>
            {(['About', 'Event', 'Reviews'] as ProfileTab[]).map((tab) => (
              <Pressable
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: selectedTab === tab }}
                onPress={() => setSelectedTab(tab)}
                style={styles.tab}
              >
                <Text
                  style={[
                    styles.tabText,
                    selectedTab === tab && styles.tabTextSelected,
                  ]}
                >
                  {tab.toUpperCase()}
                </Text>
                <View
                  style={[
                    styles.tabIndicator,
                    selectedTab === tab && styles.tabIndicatorSelected,
                  ]}
                />
              </Pressable>
            ))}
          </View>

          {selectedTab === 'About' ? (
            <View style={styles.aboutContent}>
              <Text
                numberOfLines={showFullAbout ? undefined : 4}
                style={styles.aboutText}
              >
                Enjoy your favorite dishe and a lovely your friends and family
                and have a great time. Food from local food trucks will be
                available for purchase.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowFullAbout((value) => !value)}
              >
                <Text style={styles.readMore}>
                  {showFullAbout ? 'Read Less' : 'Read More'}
                </Text>
              </Pressable>
              <Text style={styles.sectionTitle}>POPULAR EVENTS</Text>
              {organizerEvents.slice(0, 2).map(renderEvent)}
            </View>
          ) : null}

          {selectedTab === 'Event' ? (
            <View style={styles.eventList}>
              {organizerEvents.map(renderEvent)}
            </View>
          ) : null}

          {selectedTab === 'Reviews' ? (
            <View style={styles.reviewList}>
              {reviews.map((review) => (
                <View key={review.id} style={styles.review}>
                  <Image
                    source={require('../../assets/images/notification-avatar-3.png')}
                    style={styles.reviewAvatar}
                  />
                  <View style={styles.reviewContent}>
                    <View style={styles.reviewHeading}>
                      <Text style={styles.reviewName}>{review.name}</Text>
                      <Text style={styles.reviewTime}>{review.time}</Text>
                    </View>
                    <View style={styles.rating}>
                      {[0, 1, 2, 3].map((star) => (
                        <Feather
                          key={star}
                          name="star"
                          size={15}
                          color="#FFB648"
                        />
                      ))}
                    </View>
                    <Text style={styles.reviewText}>
                      Cinemas is the ultimate experience to see new movies in
                      Gold Class or Vmax. Find a cinema near you.
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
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
    backgroundColor: colors.white,
  },
  header: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerButton: {
    width: 28,
    height: 42,
    justifyContent: 'center',
  },
  headerSpacer: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingBottom: 28,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginTop: 25,
  },
  name: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 23,
    marginTop: 27,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  stat: {
    width: 86,
    alignItems: 'center',
  },
  statCount: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 15,
  },
  statLabel: {
    color: '#89899A',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    marginTop: 5,
  },
  statDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#E4E4EA',
    marginHorizontal: 9,
  },
  profileActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  followButton: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 12,
    backgroundColor: '#5669FF',
  },
  followingButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  followText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
  },
  followingText: {
    color: colors.primary,
  },
  messageButton: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
  },
  messageText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
  },
  tabs: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    marginTop: 30,
  },
  tab: {
    minWidth: 58,
    alignItems: 'center',
  },
  tabText: {
    color: '#858597',
    fontFamily: fontFamilies.regular,
    fontSize: 15,
  },
  tabTextSelected: {
    color: colors.primary,
  },
  tabIndicator: {
    width: '100%',
    height: 3,
    borderRadius: 2,
    marginTop: 11,
  },
  tabIndicatorSelected: {
    backgroundColor: colors.primary,
  },
  aboutContent: {
    width: '100%',
    paddingHorizontal: 26,
    paddingTop: 20,
  },
  aboutText: {
    color: '#3C3E56',
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 25,
  },
  readMore: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    marginTop: 2,
  },
  sectionTitle: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    marginTop: 28,
    marginBottom: 13,
  },
  eventList: {
    width: '100%',
    paddingHorizontal: 21,
    paddingTop: 20,
    gap: 16,
  },
  eventCard: {
    width: '100%',
    minHeight: 112,
    justifyContent: 'center',
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.white,
    position: 'relative',
    shadowColor: '#25254A',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 3,
  },
  eventMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  eventImage: {
    width: 79,
    height: 92,
    borderRadius: 12,
  },
  eventInfo: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    justifyContent: 'center',
    marginLeft: 18,
    marginRight: 7,
  },
  eventDate: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
    marginBottom: 7,
  },
  eventTitle: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 21,
  },
  eventDistance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  eventDistanceText: {
    color: '#7C7C8B',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
  },
  bookmarkButton: {
    position: 'absolute',
    top: 16,
    right: 15,
    padding: 2,
  },
  reviewList: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 23,
    gap: 20,
  },
  review: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginTop: 4,
  },
  reviewContent: {
    flex: 1,
  },
  reviewHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewName: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 16,
  },
  reviewTime: {
    color: '#A8A8B5',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  rating: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 5,
  },
  reviewText: {
    color: '#171629',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 26,
    marginTop: 8,
  },
});

export default OrganizerProfileScreen;
