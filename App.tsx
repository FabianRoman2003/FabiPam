/**
 * FabiPam 💕 — App de Fabián y Pamela
 * "¿Qué comemos hoy?" + sus restaurantes y platos favoritos de Cochabamba.
 *
 * @format
 */
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/theme';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default App;
