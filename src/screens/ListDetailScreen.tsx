import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { Button, ErrorBanner, Input, Screen, SyncStatus, styles } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { AppStackParams } from '../navigation';
import { addItem, deleteItem, renameItem, setItemChecked, subscribeToItems } from '../services/itemService';
import { deleteList, renameList, subscribeToList } from '../services/listService';
import { colors } from '../theme';
import type { GroceryItem, GroceryList } from '../types';
import { friendlyError } from '../utils/errors';
import { validateName } from '../utils/validation';

type Props = NativeStackScreenProps<AppStackParams, 'ListDetail'>;

export default function ListDetailScreen({ navigation, route }: Props) {
  const { listId } = route.params;
  const { user } = useAuth();
  const [list, setList] = useState<GroceryList | null>(null);
  const [items, setItems] = useState<GroceryItem[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState('');
  const [editing, setEditing] = useState<{ id: string; value: string } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const isOwner = !!list && list.ownerUid === user?.uid;

  // If the owner removes us, or deletes the list, Firestore rules start denying reads.
  const lostAccess = (e: unknown) => {
    const code = (e as { code?: string })?.code;
    if (code === 'permission-denied' || code === 'not-found') {
      Alert.alert('List unavailable', 'This list was deleted or you no longer have access to it.');
      navigation.popToTop();
    } else {
      setError(friendlyError(e));
    }
  };

  // Two live subscriptions: the list document (name, members) and its items.
  // Both are torn down when leaving the screen (SRS 3.6.3).
  useEffect(() => {
    const unsubList = subscribeToList(
      listId,
      l => {
        if (!l) return lostAccess({ code: 'not-found' });
        setList(l);
        navigation.setOptions({ title: l.name });
      },
      lostAccess,
    );
    const unsubItems = subscribeToItems(
      listId,
      (data, hasPending) => {
        setItems(data);
        setPending(hasPending);
      },
      lostAccess,
    );
    return () => {
      unsubList();
      unsubItems();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Text
          accessibilityRole="button"
          style={{ color: colors.primary, fontWeight: '700' }}
          onPress={() => navigation.navigate('Members', { listId })}
        >
          Members
        </Text>
      ),
    });
  }, [navigation, listId]);

  // Writes are fire-and-report: the listener shows the change optimistically marked
  // "Saving…"; if the server rejects it, the change is rolled back and we show why.
  const run = (p: Promise<unknown>) => p.catch(e => setError(friendlyError(e)));

  const onAdd = () => {
    if (!user) return;
    const problem = validateName(newItem, 'grocery item');
    if (problem) return setError(problem);
    setError(null);
    run(addItem(listId, user.uid, newItem));
    setNewItem('');
  };

  const onSaveEdit = () => {
    if (!editing) return;
    const problem = validateName(editing.value, 'grocery item');
    if (problem) return setError(problem);
    setError(null);
    run(renameItem(listId, editing.id, editing.value));
    setEditing(null);
  };

  const onDeleteItem = (item: GroceryItem) => {
    Alert.alert('Delete item', `Remove "${item.itemName}" from this list?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(deleteItem(listId, item.id)) },
    ]);
  };

  const onSaveRename = () => {
    if (renaming === null) return;
    const problem = validateName(renaming, 'list name');
    if (problem) return setError(problem);
    setError(null);
    run(renameList(listId, renaming));
    setRenaming(null);
  };

  const onDeleteList = () => {
    Alert.alert('Delete list', 'This permanently deletes the list and all of its items for everyone. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            navigation.popToTop();
            await deleteList(listId);
          } catch (e) {
            Alert.alert('Could not delete list', friendlyError(e));
          }
        },
      },
    ]);
  };

  if (!list || !items) {
    return (
      <Screen>
        <ErrorBanner message={error} />
        {!error && <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} />}
      </Screen>
    );
  }

  const shared = list.memberUids.length > 1;
  const remaining = items.filter(i => !i.checked).length;

  return (
    <Screen>
      <Text style={styles.muted}>
        {shared ? `👥 Shared with ${list.memberUids.length - 1} ${list.memberUids.length === 2 ? 'person' : 'people'}` : 'Private list'} · {remaining} of{' '}
        {items.length} left
      </Text>
      <SyncStatus pending={pending} />

      <View style={[styles.row, { marginTop: 8 }]}>
        <Input
          style={{ flex: 1 }}
          placeholder="Add a grocery item…"
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={onAdd}
          returnKeyType="done"
          accessibilityLabel="New grocery item"
        />
        <Button title="Add" small onPress={onAdd} style={{ marginTop: 10 }} />
      </View>
      <ErrorBanner message={error} />

      {items.length === 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>A fresh start</Text>
          <Text style={styles.muted}>Add your first grocery item above. Everyone on this list will see it instantly.</Text>
        </View>
      )}

      {items.map(item =>
        editing?.id === item.id ? (
          <View key={item.id} style={styles.card}>
            <Input value={editing.value} onChangeText={v => setEditing({ id: item.id, value: v })} autoFocus onSubmitEditing={onSaveEdit} />
            <View style={[styles.row, { marginTop: 10 }]}>
              <Button title="Save" small onPress={onSaveEdit} style={{ flex: 1 }} />
              <Button title="Cancel" small variant="secondary" onPress={() => setEditing(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <View key={item.id} style={[styles.card, { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }]}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.checked }}
              style={{ flex: 1, paddingVertical: 10 }}
              onPress={() => run(setItemChecked(listId, item.id, !item.checked))}
            >
              <Text style={{ fontSize: 16, color: item.checked ? '#7C887E' : colors.text, textDecorationLine: item.checked ? 'line-through' : 'none' }}>
                {item.checked ? '☑' : '☐'}  {item.itemName}
              </Text>
            </Pressable>
            <Text style={{ color: colors.primary, padding: 10 }} onPress={() => setEditing({ id: item.id, value: item.itemName })}>
              Edit
            </Text>
            <Text style={{ color: colors.danger, padding: 10 }} onPress={() => onDeleteItem(item)}>
              Delete
            </Text>
          </View>
        ),
      )}

      {isOwner && (
        <View style={[styles.card, { marginTop: 28, backgroundColor: colors.tint }]}>
          <Text style={styles.cardTitle}>List settings</Text>
          {renaming !== null ? (
            <>
              <Input value={renaming} onChangeText={setRenaming} autoFocus onSubmitEditing={onSaveRename} />
              <View style={[styles.row, { marginTop: 10 }]}>
                <Button title="Save name" small onPress={onSaveRename} style={{ flex: 1 }} />
                <Button title="Cancel" small variant="secondary" onPress={() => setRenaming(null)} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <Button title="Rename list" variant="secondary" onPress={() => setRenaming(list.name)} />
          )}
          <Button title="Delete list" variant="danger" onPress={onDeleteList} />
        </View>
      )}
    </Screen>
  );
}
