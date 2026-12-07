import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { act } from '../lib/actions';
import { INDIAN_CITIES } from '../lib/catalog';
import { propLabel, uid, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Btn, Select, st } from '../lib/ui';

export default function AddProperty() {
  const { s, set } = useStore();
  const first = s.props.length === 0;
  const [city, setCity] = useState('');
  const [apartment, setApartment] = useState('');
  const [block, setBlock] = useState('');
  const [flat, setFlat] = useState('');
  const ok = city && apartment.trim() && flat.trim();
  const dupe = s.props.some((p) => p.city === city && p.apartment.toLowerCase() === apartment.trim().toLowerCase() && p.block.toLowerCase() === block.trim().toLowerCase() && p.flat.toLowerCase() === flat.trim().toLowerCase());
  const save = () => {
    if (!ok || dupe) return;
    const id = uid();
    set(act.addProperty(id, city, apartment, block, flat));
    router.replace({ pathname: '/add-tenant', params: { prop: id, first: first ? '1' : '' } });
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#fff' }}>
      <Stack.Screen options={{ title: first ? '' : 'Add property', headerBackVisible: !first, gestureEnabled: !first }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        {first ? (
          <>
            <Text style={{ fontSize: 13, color: C.mute, fontWeight: '600' }}>Step 1 of 2</Text>
            <Text style={{ fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.6, marginTop: 4 }}>Add your property</Text>
            <Text style={{ fontSize: 16, color: C.mute, marginTop: 6, marginBottom: 28 }}>Start with one home. You can add more later.</Text>
          </>
        ) : <View style={{ height: 8 }} />}
        <Select label="City" value={city} options={INDIAN_CITIES} onChange={setCity} placeholder="Choose a city in India" />
        <Text style={st.label}>Apartment or society</Text>
        <TextInput value={apartment} onChangeText={setApartment} placeholder="e.g. Prestige Lakeside Habitat" placeholderTextColor={C.mute} autoCapitalize="words" style={[st.input, { marginBottom: 16 }]} />
        <Text style={st.label}>Block or tower (optional)</Text>
        <TextInput value={block} onChangeText={setBlock} placeholder="e.g. Block C" placeholderTextColor={C.mute} autoCapitalize="words" style={[st.input, { marginBottom: 16 }]} />
        <Text style={st.label}>Flat number</Text>
        <TextInput value={flat} onChangeText={setFlat} placeholder="e.g. 1204" placeholderTextColor={C.mute} style={[st.input, { marginBottom: 20 }]} />
        {ok ? (
          <View style={{ backgroundColor: C.faint, borderRadius: 12, padding: 14, marginBottom: 20 }}>
            <Text style={{ color: C.mute, fontSize: 13 }}>Will appear as</Text>
            <Text style={{ color: C.ink, fontSize: 16, fontWeight: '600', marginTop: 2 }}>{propLabel(apartment.trim(), block.trim(), flat.trim())}</Text>
            <Text style={{ color: C.mute, fontSize: 14 }}>{city}</Text>
          </View>
        ) : null}
        {dupe ? <Text style={{ color: C.red, marginBottom: 12 }}>You've already added this flat.</Text> : null}
        <Btn kind="pri" label="Save and continue" onPress={save} disabled={!ok || dupe} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
