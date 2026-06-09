// ============================================================
//  Navegación: 5 pestañas + pantallas de detalle
// ============================================================
import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import QueComemosScreen from '../screens/QueComemosScreen';
import FavoritosScreen from '../screens/FavoritosScreen';
import ExplorarScreen from '../screens/ExplorarScreen';
import WishlistScreen from '../screens/WishlistScreen';
import HistorialScreen from '../screens/HistorialScreen';
import RestauranteDetailScreen from '../screens/RestauranteDetailScreen';
import AgregarRestauranteScreen from '../screens/AgregarRestauranteScreen';
import { colors } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function icono(emoji: string) {
  return ({ focused }: { focused: boolean }) => (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
  );
}

const headerComun = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.textOnPrimary,
  headerTitleStyle: { fontWeight: '800' as const },
};

function Tabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        ...headerComun,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        // Suma el inset inferior para que la barra de botones de Android NO tape las pestañas
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}>
      <Tab.Screen
        name="QueComemos"
        component={QueComemosScreen}
        options={{ title: '¿Qué comemos?', tabBarLabel: 'Ruleta', tabBarIcon: icono('🎲') }}
      />
      <Tab.Screen
        name="Favoritos"
        component={FavoritosScreen}
        options={{ title: 'Nuestros favoritos', tabBarLabel: 'Favoritos', tabBarIcon: icono('❤️') }}
      />
      <Tab.Screen
        name="Explorar"
        component={ExplorarScreen}
        options={{ title: 'Explorar Cochabamba', tabBarLabel: 'Explorar', tabBarIcon: icono('🗺️') }}
      />
      <Tab.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ title: 'Por probar', tabBarLabel: 'Wishlist', tabBarIcon: icono('⭐') }}
      />
      <Tab.Screen
        name="Historial"
        component={HistorialScreen}
        options={{ title: 'Historial', tabBarLabel: 'Historial', tabBarIcon: icono('📖') }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={headerComun}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="RestauranteDetail"
          component={RestauranteDetailScreen}
          options={{ title: 'Restaurante' }}
        />
        <Stack.Screen
          name="AgregarRestaurante"
          component={AgregarRestauranteScreen}
          options={{ title: 'Agregar restaurante' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
