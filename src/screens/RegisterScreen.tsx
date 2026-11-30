import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Text } from 'react-native';
import { Button, ErrorBanner, Input, LinkText, Screen, styles } from '../components/ui';
import type { AuthStackParams } from '../navigation';
import { register } from '../services/authService';
import { friendlyError } from '../utils/errors';
import { validateRegistration } from '../utils/validation';

type Props = NativeStackScreenProps<AuthStackParams, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    const problem = validateRegistration({ displayName, email, password, confirm });
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    try {
      await register(displayName, email, password);
      // SRS 3.1.5: show confirmation and return to Sign In instead of opening Lists.
      navigation.navigate('SignIn', { email: email.trim(), justRegistered: true });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.brand}>
        SimpLIST <Text style={styles.brandSmall}>GROCERIES</Text>
      </Text>
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.muted}>A little less planning. A little more living.</Text>
      <Input placeholder="Display name" value={displayName} onChangeText={setDisplayName} autoComplete="name" />
      <Input
        placeholder="Email address"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
      />
      <Input placeholder="Password (6+ characters)" secureTextEntry value={password} onChangeText={setPassword} textContentType="newPassword" />
      <Input placeholder="Confirm password" secureTextEntry value={confirm} onChangeText={setConfirm} textContentType="newPassword" />
      <ErrorBanner message={error} />
      <Button title="Register" onPress={onSubmit} busy={busy} />
      <LinkText onPress={() => navigation.goBack()}>Back to Sign In</LinkText>
    </Screen>
  );
}
