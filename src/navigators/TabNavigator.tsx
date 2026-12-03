import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import { StyleSheet, View } from 'react-native';
import { HomeScreen } from '../screens';
import AddEventScreen from '../screens/home/AddEventScreen';
import MapViewScreen from '../screens/home/MapViewScreen';
import MyEventsScreen from '../screens/home/MyEventsScreen';
import MyProfileScreen from '../screens/home/MyProfileScreen';
import { colors } from '../constants/appColor';
import { fontFamilies } from '../constants/fontFamilies';
import ScreenFocus from './ScreenFocus';

const Tab = createBottomTabNavigator();

const tabIcons = {
  Explore: 'compass',
  Events: 'calendar',
  Map: 'map-pin',
  Profile: 'user',
} as const;

const TabNavigator = () => {
  return (
    <Tab.Navigator
      id="MainTab"
      initialRouteName="Explore"
      backBehavior="history"
      screenLayout={({ children }) => <ScreenFocus>{children}</ScreenFocus>}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        tabBarLabelStyle: { fontFamily: fontFamilies.regular, fontSize: 12 },
        tabBarStyle: styles.tabBar,
        tabBarAccessibilityLabel: route.name === 'Add' ? 'Add event' : route.name,
        tabBarLabel: route.name === 'Add' ? () => null : undefined,
        tabBarIcon: ({ color, size }) => route.name === 'Add' ? (
          <View style={styles.addIcon}>
            <Feather name="plus" color={colors.white} size={size} />
          </View>
        ) : (
          <Feather name={tabIcons[route.name as keyof typeof tabIcons]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Explore" component={HomeScreen} />
      <Tab.Screen name="Events" component={MyEventsScreen} />
      <Tab.Screen name="Add" component={AddEventScreen} />
      <Tab.Screen name="Map" component={MapViewScreen} />
      <Tab.Screen name="Profile" component={MyProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    minHeight: 62,
    backgroundColor: colors.white,
    borderTopColor: colors.gray3,
    overflow: 'visible',
  },
  addIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
    borderRadius: 25,
    marginTop: -20,
    backgroundColor: colors.primary,
    boxShadow: '0px 4px 10px rgba(86, 105, 255, 0.24)',
  },
});

export default TabNavigator;
