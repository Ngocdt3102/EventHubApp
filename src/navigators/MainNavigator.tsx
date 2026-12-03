import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import EventDetailsScreen from '../screens/home/EventDetailsScreen';
import SearchScreen from '../screens/home/SearchScreen';
import SeeAllEventsScreen from '../screens/home/SeeAllEventsScreen';
import FilterScreen from '../screens/home/FilterScreen';
import MapViewScreen from '../screens/home/MapViewScreen';
import MyEventsScreen from '../screens/home/MyEventsScreen';
import MenuScreen from '../screens/home/MenuScreen';
import MyProfileScreen from '../screens/home/MyProfileScreen';
import NotificationScreen from '../screens/home/NotificationScreen';
import OrganizerProfileScreen from '../screens/home/OrganizerProfileScreen';
import InviteFriendScreen from '../screens/home/InviteFriendScreen';
import ShareEventScreen from '../screens/home/ShareEventScreen';
import ScreenFocus from './ScreenFocus';
import ProScreen from '../screens/home/ProScreen';
import CheckoutScreen from '../screens/home/CheckoutScreen';
import MessagesScreen from '../screens/home/MessagesScreen';
import SettingsScreen from '../screens/home/SettingsScreen';
import ContactScreen from '../screens/home/ContactScreen';
import HelpScreen from '../screens/home/HelpScreen';
import BookmarksScreen from '../screens/home/BookmarksScreen';
import CalendarScreen from '../screens/home/CalendarScreen';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  return (
    <Stack.Navigator
      id="MainStack"
      screenLayout={({ children }) => <ScreenFocus>{children}</ScreenFocus>}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen name="Pro" component={ProScreen} options={{ headerShown: true, title: "Upgrade Pro" }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ headerShown: true, title: "Ticket payment" }} />
      <Stack.Screen name="Messages" component={MessagesScreen} options={{ headerShown: true, title: "Messages" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: "Settings" }} />
      <Stack.Screen name="Contact" component={ContactScreen} options={{ headerShown: true, title: "Contact Us" }} />
      <Stack.Screen name="Help" component={HelpScreen} options={{ headerShown: true, title: "Help & FAQs" }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
      <Stack.Screen name="MapView" component={MapViewScreen} />
      <Stack.Screen name="MyEvents" component={MyEventsScreen} />
      <Stack.Screen name="Bookmarks" component={BookmarksScreen} options={{ headerShown: true }} />
      <Stack.Screen name="Calendar" component={CalendarScreen} options={{ headerShown: true }} />
      <Stack.Screen name="MyProfile" component={MyProfileScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="OrganizerProfile" component={OrganizerProfileScreen} />
      <Stack.Screen name="InviteFriend" component={InviteFriendScreen} />
      <Stack.Screen name="ShareEvent" component={ShareEventScreen} />
      <Stack.Screen
        name="Menu"
        component={MenuScreen}
        options={{
          presentation: 'transparentModal',
          animation: 'slide_from_left',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen name="SearchScreen" component={SearchScreen} />
      <Stack.Screen name="SeeAllEvents" component={SeeAllEventsScreen} />
      <Stack.Screen
        name="Filter"
        component={FilterScreen}
        options={{
          presentation: 'transparentModal',
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
