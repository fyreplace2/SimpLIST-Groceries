import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, ErrorBanner, Input, LinkText, Screen, styles } from '../components/ui';
import type { AuthStackParams } from '../navigation';
import { signIn } from '../services/authService';
import { friendlyError } from '../utils/errors';
import { validateSignIn } from '../utils/validation';

type Props = NativeStackScreenProps<AuthStackParams, 'SignIn'>;

export default function SignInScreen({ navigation, route }: Props) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const justRegistered = route.params?.justRegistered;

  useEffect(() => {
    if (route.params?.email) setEmail(route.params.email);
  }, [route.params?.email]);

  const onSubmit = async () => {
    const problem = validateSignIn(email, password);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      // On success the auth listener swaps to the signed-in stack automatically.
    } catch (e) {
      setError(friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.brand}>
        SimpLIST <Text style={styles.brandSmall}>GROCERIES</Text>
      </Text>
      <Text style={styles.title}>Less to remember. More to share.</Text>
      <Text style={styles.muted}>Sign in to your everyday essentials.</Text>
      {justRegistered && (
        <View style={[styles.card, { backgroundColor: '#EAF3E8' }]}>
          <Text style={styles.muted}>Account created! Sign in with your new email and password.</Text>
        </View>
      )}
      <Input
        placeholder="Email address"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="username"
        value={email}
        onChangeText={setEmail}
      />
      <Input
        placeholder="Password"
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={onSubmit}
      />
      <ErrorBanner message={error} />
      <Button title="Sign In" onPress={onSubmit} busy={busy} />
      <LinkText onPress={() => navigation.navigate('Register')}>Don't have an account? Register</LinkText>
    </Screen>
  );
}
