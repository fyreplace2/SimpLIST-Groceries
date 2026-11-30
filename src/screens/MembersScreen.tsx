import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { Button, ErrorBanner, Input, Screen, styles } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { AppStackParams } from '../navigation';
import { subscribeToList } from '../services/listService';
import { inviteMember, removeMember } from '../services/memberService';
import { colors } from '../theme';
import type { GroceryList } from '../types';
import { friendlyError } from '../utils/errors';

type Props = NativeStackScreenProps<AppStackParams, 'Members'>;

export default function MembersScreen({ navigation, route }: Props) {
  const { listId } = route.params;
  const { user } = useAuth();
  const [list, setList] = useState<GroceryList | null>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(
    () =>
      subscribeToList(
        listId,
        l => (l ? setList(l) : navigation.popToTop()),
        () => {
          Alert.alert('List unavailable', 'This list was deleted or you no longer have access to it.');
          navigation.popToTop();
        },
      ),
    [listId, navigation],
  );

  if (!list || !user) return <Screen><ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} /></Screen>;

  // SRS 3.4.3: everyone on the list sees who is on it; only the creator sees controls.
  const isOwner = list.ownerUid === user.uid;
  const ordered = [list.ownerUid, ...list.memberUids.filter(u => u !== list.ownerUid)];

  const onInvite = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const entry = await inviteMember(list, user.uid, email);
      setNotice(`${entry.displayName || entry.email} now has access to this list.`);
      setEmail('');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const onRemove = (uid: string) => {
    const who = list.members[uid]?.displayName || list.members[uid]?.email || 'this person';
    Alert.alert('Remove member', `Remove ${who}? They will immediately lose access to this list.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeMember(list, user.uid, uid).catch(e => setError(friendlyError(e))),
      },
    ]);
  };

  return (
    <Screen>
      <Text style={styles.title}>{list.name}</Text>
      <Text style={styles.muted}>{isOwner ? 'You created this list. You can invite and remove people.' : 'Only the list creator can invite or remove people.'}</Text>

      {ordered.map(uid => {
        const m = list.members[uid];
        const owner = uid === list.ownerUid;
        return (
          <View key={uid} style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>
                {m?.displayName || m?.email || 'Member'} {uid === user.uid ? '(you)' : ''}
              </Text>
              <Text style={styles.muted}>
                {m?.email} · {owner ? 'Creator' : 'Member'}
              </Text>
            </View>
            {isOwner && !owner && (
              <Text accessibilityRole="button" style={{ color: colors.danger, fontWeight: '700', padding: 8 }} onPress={() => onRemove(uid)}>
                Remove
              </Text>
            )}
          </View>
        );
      })}

      {isOwner && (
        <View style={[styles.card, { marginTop: 24 }]}>
          <Text style={styles.cardTitle}>Invite someone</Text>
          <Text style={styles.muted}>They need a SimpLIST account. Enter the email they registered with.</Text>
          <Input
            placeholder="friend@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={onInvite}
          />
          <ErrorBanner message={error} />
          {notice && <Text style={[styles.muted, { color: colors.primary, marginTop: 10 }]}>{notice}</Text>}
          <Button title="Invite" onPress={onInvite} busy={busy} />
        </View>
      )}
      {!isOwner && <ErrorBanner message={error} />}
    </Screen>
  );
}
