import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from './src/store/store';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AddReportScreen from './src/screens/AddReportScreen';

const Stack = createStackNavigator();

export default function App() {
  const token = useAuthStore((state) => state.token);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {token == null ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Kampus Health' }} />
            <Stack.Screen name="AddReport" component={AddReportScreen} options={{ title: 'New Report' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
