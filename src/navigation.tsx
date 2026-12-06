// Navigation: two separate stacks. Signed-out users can only reach Sign In / Register;
// the list screens are only mounted when Firebase reports a signed-in user (SRS 3.2.3).
import {
  getPathFromState as defaultGetPathFromState,
  getStateFromPath as defaultGetStateFromPath,
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { useAuth } from './context/AuthContext';
import ListDetailScreen from './screens/ListDetailScreen';
import ListsScreen from './screens/ListsScreen';
import MembersScreen from './screens/MembersScreen';
import RegisterScreen from './screens/RegisterScreen';
import SignInScreen from './screens/SignInScreen';
import { colors } from './theme';

export type AuthStackParams = { SignIn: { email?: string; justRegistered?: boolean } | undefined; Register: undefined };
export type AppStackParams = {
  Lists: undefined;
  ListDetail: { listId: string; name: string };
  Members: { listId: string };
};

// Web only: give each screen its own URL so the browser's Back/Forward buttons move
// between screens. The site is served from a sub-folder on GitHub Pages, so that
// prefix is removed before matching and added back when building URLs.
const WEB_BASE = '/SimpLIST-Groceries/app';
const linking: LinkingOptions<any> | undefined =
  Platform.OS === 'web'
    ? {
        prefixes: [],
        config: {
          screens: {
            SignIn: 'signin',
            Register: 'register',
            Lists: '',
            ListDetail: 'list/:listId',
            Members: 'list/:listId/members',
          },
        },
        getStateFromPath: (path, options) => defaultGetStateFromPath(path.replace(new RegExp(`^/?${WEB_BASE.slice(1)}`), '') || '/', options),
        getPathFromState: (state, options) => WEB_BASE + defaultGetPathFromState(state, options),
      }
    : undefined;

const AuthStack = createNativeStackNavigator<AuthStackParams>();
const AppStack = createNativeStackNavigator<AppStackParams>();

const headerOptions = {
  headerTintColor: colors.primary,
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTitleStyle: { color: colors.text, fontWeight: '700' as const },
};

export default function RootNavigation() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking} documentTitle={{ formatter: (options, route) => `${options?.title ?? route?.name ?? 'SimpLIST'} · SimpLIST Groceries` }}>
      {user ? (
        <AppStack.Navigator screenOptions={headerOptions}>
          <AppStack.Screen name="Lists" component={ListsScreen} options={{ title: 'My Grocery Lists' }} />
          <AppStack.Screen name="ListDetail" component={ListDetailScreen} options={({ route }) => ({ title: route.params.name })} />
          <AppStack.Screen name="Members" component={MembersScreen} options={{ title: 'List Members' }} />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Sign In' }} />
          <AuthStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
