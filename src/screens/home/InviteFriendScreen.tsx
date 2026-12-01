import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

type Friend = {
  id: string;
  name: string;
  followers: string;
  avatar: number;
};

const friends: Friend[] = [
  { id: 'alex', name: 'Alex Lee', followers: '2k Followers', avatar: 1 },
  { id: 'micheal', name: 'Micheal Ulasi', followers: '56 Followers', avatar: 2 },
  { id: 'cristofer', name: 'Cristofer', followers: '300 Followers', avatar: 3 },
  { id: 'david', name: 'David Silbia', followers: '5k Followers', avatar: 4 },
  { id: 'ashfak', name: 'Ashfak Sayem', followers: '402 Followers', avatar: 5 },
  { id: 'rocks', name: 'Rocks Velkeinjen', followers: '893 Followers', avatar: 6 },
  { id: 'roman', name: 'Roman Kutepov', followers: '225 Followers', avatar: 2 },
  { id: 'cristofer-nolan', name: 'Cristofer Nolan', followers: '322 Followers', avatar: 4 },
  { id: 'jhon', name: 'Jhon Wick', followers: '2k Followers', avatar: 1 },
  { id: 'zenifero', name: 'Zenifero Bolex', followers: '3k Followers', avatar: 3 },
];

const avatars = [
  require('../../assets/images/notification-avatar-1.png'),
  require('../../assets/images/notification-avatar-2.png'),
  require('../../assets/images/notification-avatar-3.png'),
  require('../../assets/images/notification-avatar-4.png'),
  require('../../assets/images/notification-avatar-5.png'),
  require('../../assets/images/notification-avatar-6.png'),
];

const InviteFriendScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [search, setSearch] = useState('');
  const [selectedFriends, setSelectedFriends] = useState<string[]>([
    'alex',
    'cristofer',
    'ashfak',
    'roman',
    'jhon',
  ]);
  const filteredFriends = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? friends.filter((friend) =>
          friend.name.toLowerCase().includes(query),
        )
      : friends;
  }, [search]);

  const toggleFriend = (id: string) => {
    setSelectedFriends((current) =>
      current.includes(id)
        ? current.filter((friendId) => friendId !== id)
        : [...current, id],
    );
  };

  const sendInvitations = () => {
    if (selectedFriends.length === 0) {
      Alert.alert('Invite friends', 'Select at least one friend to continue.');
      return;
    }

    Alert.alert(
      'Invitations sent',
      `Your invitation was sent to ${selectedFriends.length} ${
        selectedFriends.length === 1 ? 'friend' : 'friends'
      }.`,
      [{ text: 'Done', onPress: () => navigation.goBack() }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <View style={styles.heading}>
            <Text style={styles.title}>Invite Friend</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close invite friends"
              onPress={() => navigation.goBack()}
              style={styles.closeButton}
            >
              <Feather name="x" size={20} color="#6D6D7B" />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Feather name="search" size={18} color="#A1A1AD" />
            <TextInput
              accessibilityLabel="Find a friend"
              value={search}
              onChangeText={setSearch}
              placeholder="Find Conversation"
              placeholderTextColor="#A1A1AD"
              returnKeyType="search"
              style={styles.searchInput}
            />
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.friendList}
          >
            {filteredFriends.map((friend) => {
              const isSelected = selectedFriends.includes(friend.id);

              return (
                <Pressable
                  key={friend.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => toggleFriend(friend.id)}
                  style={styles.friendRow}
                >
                  <Image
                    source={avatars[friend.avatar - 1]}
                    style={styles.avatar}
                  />
                  <View style={styles.friendDetails}>
                    <Text style={styles.friendName}>{friend.name}</Text>
                    <Text style={styles.followers}>{friend.followers}</Text>
                  </View>
                  <View
                    style={[
                      styles.checkbox,
                      isSelected && styles.checkboxSelected,
                    ]}
                  >
                    {isSelected ? (
                      <Feather name="check" size={13} color={colors.white} />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
            {filteredFriends.length === 0 ? (
              <Text style={styles.noResults}>No friends found.</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={sendInvitations}
              style={styles.continueButton}
            >
              <Text style={styles.continueText}>Continue</Text>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F3F8',
  },
  screen: {
    flex: 1,
    paddingTop: 14,
    backgroundColor: '#F3F3F8',
  },
  sheet: {
    flex: 1,
    overflow: 'hidden',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: colors.white,
  },
  grabber: {
    width: 28,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E7E7EB',
    alignSelf: 'center',
    marginTop: 12,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 14,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 22,
  },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    marginHorizontal: 24,
    marginTop: 17,
    borderRadius: 12,
    backgroundColor: '#F7F7FA',
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
  },
  friendList: {
    paddingHorizontal: 24,
    paddingTop: 23,
    paddingBottom: 14,
  },
  friendRow: {
    minHeight: 61,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
  },
  friendDetails: {
    flex: 1,
    marginLeft: 11,
  },
  friendName: {
    color: '#171629',
    fontFamily: fontFamilies.medium,
    fontSize: 14,
  },
  followers: {
    color: '#888896',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    marginTop: 3,
  },
  checkbox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D5D5DC',
    borderRadius: 6,
  },
  checkboxSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  noResults: {
    color: '#888896',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 36,
  },
  footer: {
    paddingHorizontal: 28,
    paddingTop: 10,
    paddingBottom: 18,
    backgroundColor: colors.white,
  },
  continueButton: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderRadius: 13,
    backgroundColor: colors.primary,
  },
  continueText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
  },
});

export default InviteFriendScreen;
