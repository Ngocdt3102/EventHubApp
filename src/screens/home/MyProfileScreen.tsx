import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import React, { useEffect, useState } from 'react';
import {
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

const initialInterests = [
  { label: 'Games Online', color: '#6B7AED' },
  { label: 'Concert', color: '#EE544A' },
  { label: 'Music', color: '#FF8D5D' },
  { label: 'Art', color: '#7D67EE' },
  { label: 'Movie', color: '#29D697' },
  { label: 'Others', color: '#39D1F2' },
];

const MyProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { profile, saveProfile } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [photo, setPhoto] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingInterests, setIsEditingInterests] = useState(false);
  const [showFullAbout, setShowFullAbout] = useState(false);
  const [interests, setInterests] = useState<typeof initialInterests>([]);
  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setAbout(profile.about);
    setPhoto(profile.photo);
    setInterests(initialInterests.filter(({ label }) => profile.interests.includes(label)));
  }, [profile]);
  const save = (finish: () => void) => submit(async () => {
    await saveProfile({ name, about, photo, interests: interests.map(({ label }) => label) });
    finish();
  });

  const toggleInterest = (label: string) => {
    setInterests((current) => {
      if (current.some((interest) => interest.label === label)) {
        return current.filter((interest) => interest.label !== label);
      }

      const interest = initialInterests.find(
        (candidate) => candidate.label === label,
      );
      return interest ? [...current, interest] : current;
    });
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
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {profile?.photo ? (
            <Image source={{ uri: profile.photo }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF0FF' }]}>
              <Text style={styles.name}>{(profile?.name || 'E').slice(0, 1).toUpperCase()}</Text>
            </View>
          )}
          {isEditing ? (
            <TextInput
              value={name}
              onChangeText={setName}
              accessibilityLabel="Profile name"
              style={styles.nameInput}
              placeholder="Your name"
            />
          ) : (
            <Text style={styles.name}>{profile?.name ?? "EventHub member"}</Text>
          )}

          {isEditing ? (
            <TextInput value={photo} onChangeText={setPhoto} accessibilityLabel="Profile photo URL"
              placeholder="https:// profile photo URL" keyboardType="url" style={styles.nameInput} />
          ) : null}
          {message ? <Text accessibilityRole="alert" style={{ color: '#A32030' }}>{message}</Text> : null}

          <Pressable
            accessibilityRole="button"
            disabled={busy || !profile || isEditingInterests}
            onPress={() => isEditing ? save(() => setIsEditing(false)) : setIsEditing(true)}
            style={styles.editButton}
          >
            <Feather
              name={isEditing ? 'check' : 'edit-3'}
              size={19}
              color={colors.primary}
            />
            <Text style={styles.editText}>
              {isEditing ? 'Save Profile' : 'Edit Profile'}
            </Text>
          </Pressable>

          <View style={styles.aboutSection}>
            <Text style={styles.sectionTitle}>About Me</Text>
            {isEditing ? (
              <TextInput
                value={about}
                onChangeText={setAbout}
                accessibilityLabel="About me"
                multiline
                textAlignVertical="top"
                style={styles.aboutInput}
              />
            ) : (
              <Text
                numberOfLines={showFullAbout ? undefined : 4}
                style={styles.aboutText}
              >
                {about}
                {'  '}
                <Text
                  accessibilityRole="text"
                  onPress={() => setShowFullAbout((current) => !current)}
                  style={styles.readMore}
                >
                  {showFullAbout ? 'Read Less' : 'Read More'}⌄
                </Text>
              </Text>
            )}
          </View>

          <View style={styles.interestHeading}>
            <Text style={styles.sectionTitle}>Interest</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isEditingInterests }}
              disabled={busy || !profile || isEditing}
              onPress={() => isEditingInterests ? save(() => setIsEditingInterests(false)) : setIsEditingInterests(true)}
              style={styles.changeButton}
            >
              <Feather name="edit-3" size={12} color={colors.primary} />
              <Text style={styles.changeText}>
                {isEditingInterests ? 'DONE' : 'CHANGE'}
              </Text>
            </Pressable>
          </View>
          <View style={styles.interestList}>
            {initialInterests.map((interest) => {
              const isSelected = interests.some(
                (selected) => selected.label === interest.label,
              );

              return (
                <Pressable
                  key={interest.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  disabled={!isEditingInterests}
                  onPress={() => toggleInterest(interest.label)}
                  style={[
                    styles.interestChip,
                    { backgroundColor: interest.color },
                    !isSelected && styles.interestChipUnselected,
                  ]}
                >
                  <Text style={styles.interestText}>{interest.label}</Text>
                </Pressable>
              );
            })}
          </View>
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
    height: 60,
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
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 22,
    marginLeft: 2,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 49,
    paddingBottom: 35,
  },
  avatar: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    borderRadius: 48,
  },
  name: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 23,
    marginTop: 20,
    textAlign: 'center',
  },
  nameInput: {
    alignSelf: 'center',
    minWidth: 180,
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 21,
    marginTop: 15,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8EF',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  stat: {
    alignItems: 'center',
    minWidth: 80,
  },
  statCount: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
  },
  statLabel: {
    color: '#747688',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    marginTop: 3,
  },
  statDivider: {
    width: 1,
    height: 32,
    marginHorizontal: 14,
    backgroundColor: '#D9D9D9',
  },
  editButton: {
    width: 155,
    height: 51,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 12,
    marginTop: 22,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 10,
  },
  editText: {
    color: colors.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 15,
  },
  aboutSection: {
    marginTop: 29,
  },
  sectionTitle: {
    color: '#172B4D',
    fontFamily: fontFamilies.medium,
    fontSize: 16,
  },
  aboutText: {
    color: '#3C3E56',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 25,
    marginTop: 11,
  },
  readMore: {
    color: colors.primary,
  },
  aboutInput: {
    minHeight: 98,
    color: '#3C3E56',
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8FC',
  },
  interestHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  changeButton: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#EEF0FF',
  },
  changeText: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 9,
  },
  interestList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  interestChip: {
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  interestChipUnselected: {
    opacity: 0.3,
  },
  interestText: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
});

export default MyProfileScreen;
