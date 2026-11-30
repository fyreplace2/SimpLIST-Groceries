import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Button, ErrorBanner, Input, Screen, SyncStatus, styles } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { AppStackParams } from '../navigation';
import { signOut } from '../services/authService';
import { createList, subscribeToMyLists } from '../services/listService';
import { colors } from '../theme';
import type { GroceryList } from '../types';
import { friendlyError } from '../utils/errors';
import { validateName } from '../utils/validation';

type Props = NativeStackScreenProps<AppStackParams, 'Lists'>;

export default function ListsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [lists, setLists] = useState<GroceryList[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Text accessibilityRole="button" style={{ color: colors.primary, fontWeight: '700' }} onPress={() => signOut()}>
          Sign Out
        </Text>
      ),
    });
  }, [navigation]);

  // Live list subscription; the returned unsubscribe runs on unmount, including sign-out.
  useEffect(() => {
    if (!user) return;
    return subscribeToMyLists(
      user.uid,
      (data, hasPending) => {
        setLists(data);
        setPending(hasPending);
        setError(null);
      },
      e => setError(friendlyError(e)),
    );
  }, [user]);

  const onCreate = () => {
    if (!user) return;
    const problem = validateName(newName, 'list name');
    if (problem) return setError(problem);
    setError(null);
    // The snapshot listener shows the new list immediately (as "Saving…");
    // the promise only settles once the server accepts or rejects it.
    createList(user, newName).catch(e => setError(friendlyError(e)));
    setNewName('');
    setCreating(false);
  };

  return (
    <Screen>
      <Text style={styles.muted}>Hi, {user?.displayName || user?.email}</Text>
      <Text style={styles.muted}>Every list, together in one place.</Text>
      {lists && <SyncStatus pending={pending} />}
      <ErrorBanner message={error} />

      {lists === null && !error && <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} />}
      {lists?.length === 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>No lists yet</Text>
          <Text style={styles.muted}>Create your first grocery list below. Lists you're invited to will show up here too.</Text>
        </View>
      )}

      {lists?.map(list => {
        const shared = list.memberUids.length > 1;
        const mine = list.ownerUid === user?.uid;
        return (
          <Pressable
            key={list.id}
            accessibilityRole="button"
            accessibilityLabel={`${list.name}${shared ? ', shared list' : ''}`}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
            onPress={() => navigation.navigate('ListDetail', { listId: list.id, name: list.name })}
          >
            <Text style={styles.cardTitle}>
              {list.name} {shared ? '👥' : ''}
            </Text>
            <Text style={styles.muted}>
              {shared ? `Shared · ${list.memberUids.length} people` : 'Private'}
              {mine ? '' : ` · Owner: ${list.members[list.ownerUid]?.displayName || 'another user'}`}
            </Text>
          </Pressable>
        );
      })}

      {creating ? (
        <View style={styles.card}>
          <Input placeholder="Grocery list name" value={newName} onChangeText={setNewName} autoFocus onSubmitEditing={onCreate} />
          <Text style={[styles.muted, { marginTop: 8 }]}>New lists are private until you invite someone.</Text>
          <Button title="Create" onPress={onCreate} />
          <Button title="Cancel" variant="secondary" onPress={() => { setCreating(false); setNewName(''); }} />
        </View>
      ) : (
        <Button title="+ New List" onPress={() => setCreating(true)} />
      )}
    </Screen>
  );
}
