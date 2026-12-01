import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import EventDetailsScreen from '../screens/home/EventDetailsScreen';
import SearchScreen from '../screens/home/SearchScreen';
import SeeAllEventsScreen from '../screens/home/SeeAllEventsScreen';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  return (
    <Stack.Navigator
      id="MainStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
      <Stack.Screen name="SearchScreen" component={SearchScreen} />
      <Stack.Screen name="SeeAllEvents" component={SeeAllEventsScreen} />
    </Stack.Navigator>
  );
};

export default MainNavigator;