import React from 'react';
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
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
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

import { useAuthSession } from '../../auth/AuthSession';

const MenuScreen = () => {
  const { profile, setSession } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const showUnavailable = (title: string) => {
    Alert.alert(title, 'This feature is not connected in the demo app.');
  };

  const menuItems = [
    {
      label: 'My Profile',
      icon: 'user',
      onPress: () => navigation.navigate('MyProfile'),
    },
    {
      label: 'Messages',
      icon: 'message-circle',
      badge: '3',
      onPress: () => navigation.navigate('Notifications'),
    },
    {
      label: 'Calendar',
      icon: 'calendar',
      onPress: () => navigation.navigate('MyEvents'),
    },
    {
      label: 'Bookmark',
      icon: 'bookmark',
      onPress: () => navigation.navigate('SeeAllEvents'),
    },
    {
      label: 'Contact Us',
      icon: 'mail',
      onPress: () => showUnavailable('Contact Us'),
    },
    {
      label: 'Settings',
      icon: 'settings',
      onPress: () => showUnavailable('Settings'),
    },
    {
      label: 'Helps & FAQs',
      icon: 'help-circle',
      onPress: () => showUnavailable('Helps & FAQs'),
    },
    {
      label: 'Sign Out',
      icon: 'log-out',
      onPress: async () => {
        try {
          await setSession(null);
        } catch {
          Alert.alert('Sign Out', 'Could not sign out. Try again.');
        }
      },
    },
  ];

  return (
    <SafeAreaView style={styles.overlay}>
      <StatusBar style="dark" />
      <View style={styles.drawer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.drawerContent}
        >
          {profile?.photo ? (
            <Image source={{ uri: profile.photo }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF0FF' }]}>
              <Feather name="user" size={24} color={colors.primary} />
            </View>
          )}
          <Text style={styles.name}>{profile?.name ?? 'EventHub member'}</Text>

          <View style={styles.menuList}>
            {menuItems.map(({ label, icon, badge, onPress }) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                onPress={onPress}
                style={styles.menuItem}
              >
                <View style={styles.menuIcon}>
                  <Feather name={icon} size={21} color="#7B7B7B" />
                  {badge ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.menuLabel}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => showUnavailable('Upgrade Pro')}
            style={styles.upgradeButton}
          >
            <Feather name="award" size={20} color="#00C9D0" />
            <Text style={styles.upgradeText}>Upgrade Pro</Text>
          </Pressable>
        </ScrollView>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close menu"
        onPress={() => navigation.goBack()}
        style={styles.dismissArea}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
  },
  drawer: {
    width: '68%',
    maxWidth: 320,
    backgroundColor: colors.white,
    shadowColor: '#120D26',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  drawerContent: {
    flexGrow: 1,
    paddingTop: 45,
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  name: {
    color: '#000000',
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    marginTop: 12,
  },
  menuList: {
    marginTop: 20,
    marginBottom: 20,
    gap: 4,
  },
  menuItem: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -1,
    right: -2,
    minWidth: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: '#FF9A4A',
  },
  badgeText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 8,
  },
  menuLabel: {
    color: '#111111',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
  },
  upgradeButton: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 9,
    marginTop: 'auto',
    paddingHorizontal: 13,
    borderRadius: 9,
    backgroundColor: '#E1FBFC',
  },
  upgradeText: {
    color: '#00BFC8',
    fontFamily: fontFamilies.medium,
    fontSize: 13,
  },
  dismissArea: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
});

export default MenuScreen;
