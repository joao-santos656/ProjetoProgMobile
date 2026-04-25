import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { PecaListScreen } from '../screens/pecaListScreen';
import { PecaFormScreen } from '../screens/pecaFormScreen';
import { PecaDetailScreen } from '../screens/pecaDetailScreen';

export type RootStackParamList = {
  PecaList: undefined;
  PecaForm: { id?: number };
  PecaDetail: { id: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="PecaList"
        screenOptions={{
          headerStyle: { backgroundColor: '#2269e4' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen
          name="PecaList"
          component={PecaListScreen}
          options={{ title: '   Car Power RaceParts' }}
        />
        <Stack.Screen
          name="PecaForm"
          component={PecaFormScreen}
          options={({ route }) => ({
            title: route.params?.id ? 'Editar Peça' : 'Nova Peça',
          })}
        />
        <Stack.Screen
          name="PecaDetail"
          component={PecaDetailScreen}
          options={{ title: 'Detalhes da Peça' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
