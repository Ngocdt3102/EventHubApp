import React, { useState } from 'react';
import {
  Image,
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
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

type NotificationItem = {
  id: string;
  name: string;
  message: string;
  time: string;
  avatar: number;
  invitation?: boolean;
};

const initialNotifications: NotificationItem[] = [
  {
    id: 'invite-jo-malone',
    name: 'David Silbia',
    message: 'Invite Jo Malone London’s Mother’s Day',
    time: 'Just now',
    avatar: 1,
    invitation: true,
  },
  {
    id: 'follow-adnan',
    name: 'Adnan Safi',
    message: 'Started following you',
    time: '5 min ago',
    avatar: 2,
  },
  {
    id: 'invite-jazz',
    name: 'Joan Baker',
    message: 'Invite A virtual Evening of Smooth Jazz',
    time: '20 min ago',
    avatar: 3,
    invitation: true,
  },
  {
    id: 'like-events',
    name: 'Ronald C. Kinch',
    message: 'Like you events',
    time: '1 hr ago',
    avatar: 4,
  },
  {
    id: 'join-gala',
    name: 'Clara Tolson',
    message: 'Join your Event Gala Music Festival',
    time: '9 hr ago',
    avatar: 5,
  },
  {
    id: 'invite-kids',
    name: 'Jennifer Fritz',
    message: 'Invite you International Kids Safe',
    time: 'Tue, 5:10 pm',
    avatar: 6,
    invitation: true,
  },
  {
    id: 'follow-eric',
    name: 'Eric G. Prickett',
    message: 'Started following you',
    time: 'Wed, 3:30 pm',
    avatar: 3,
  },
];

const avatars = [
  require('../../assets/images/notification-avatar-1.png'),
  require('../../assets/images/notification-avatar-2.png'),
  require('../../assets/images/notification-avatar-3.png'),
  require('../../assets/images/notification-avatar-4.png'),
  require('../../assets/images/notification-avatar-5.png'),
  require('../../assets/images/notification-avatar-6.png'),
];

const EmptyNotificationsIllustration = () => (
  <Svg width={175} height={175} viewBox="0 0 175 175">
    <Path
      d="M37 43C37 31 44 20 55 15M52 48C52 40 56 33 63 29"
      stroke="#E9EAFE"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <Path
      d="M88 21C62 21 51 42 51 70V105L40 119C36 124 40 131 47 131H129C136 131 140 124 135 119L125 105V70C125 42 113 21 88 21Z"
      fill="#FCFCFF"
    />
    <Path
      d="M76 83C83 86 94 86 101 83"
      stroke="#5669FF"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <Circle cx="73" cy="68" r="4" fill="#E5E8FF" />
    <Circle cx="103" cy="68" r="4" fill="#E5E8FF" />
    <Path
      d="M76 151C82 144 95 144 101 151C96 161 81 161 76 151Z"
      fill="#FBFBFF"
    />
    <Circle cx="142" cy="124" r="19" fill="#5669FF" />
    <SvgText
      x="142"
      y="130"
      fill="white"
      fontSize="16"
      fontWeight="600"
      textAnchor="middle"
    >
      0
    </SvgText>
  </Svg>
);

const NotificationScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [notifications, setNotifications] = useState(initialNotifications);

  const dismissNotification = (id: string) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id),
    );
  };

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
            <Feather name="arrow-left" size={21} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Notification</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear all notifications"
            onPress={() => setNotifications([])}
            style={styles.moreButton}
          >
            <Feather name="more-vertical" size={21} color={colors.text} />
          </Pressable>
        </View>

        {notifications.length > 0 ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.notificationList}
          >
            {notifications.map((notification) => (
              <View key={notification.id} style={styles.notification}>
                <Image
                  source={avatars[notification.avatar - 1]}
                  style={styles.avatar}
                />
                <View style={styles.notificationContent}>
                  <Text style={styles.message} numberOfLines={2}>
                    <Text style={styles.name}>{notification.name}</Text>
                    {' '}
                    {notification.message}
                  </Text>
                  <Text style={styles.time}>{notification.time}</Text>
                  {notification.invitation ? (
                    <View style={styles.actions}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                          dismissNotification(notification.id)
                        }
                        style={styles.rejectButton}
                      >
                        <Text style={styles.rejectText}>Reject</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                          dismissNotification(notification.id)
                        }
                        style={styles.acceptButton}
                      >
                        <Text style={styles.acceptText}>Accept</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <EmptyNotificationsIllustration />
            <Text style={styles.emptyTitle}>No Notifications!</Text>
            <Text style={styles.emptyMessage}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do
              eiusmod tempor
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
    backgroundColor: colors.white,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    width: 35,
    height: 42,
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 22,
    marginLeft: 2,
  },
  moreButton: {
    width: 34,
    height: 42,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  notificationList: {
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 24,
    gap: 16,
  },
  notification: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    minHeight: 46,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
  },
  notificationContent: {
    flex: 1,
    minWidth: 0,
    paddingRight: 45,
  },
  message: {
    color: '#3C3E56',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 22,
  },
  name: {
    color: '#060518',
    fontFamily: fontFamilies.medium,
  },
  time: {
    position: 'absolute',
    top: 4,
    right: 0,
    color: '#3C3E56',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: 13,
    marginTop: 10,
  },
  rejectButton: {
    width: 95,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 6,
  },
  rejectText: {
    color: '#706D6D',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  acceptButton: {
    width: 95,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  acceptText: {
    color: colors.white,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 55,
  },
  emptyTitle: {
    color: '#344B67',
    fontFamily: fontFamilies.medium,
    fontSize: 17,
    marginTop: 26,
  },
  emptyMessage: {
    color: '#344B67',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 26,
    marginTop: 13,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default NotificationScreen;
