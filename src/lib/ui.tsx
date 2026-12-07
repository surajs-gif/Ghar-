import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickPhotos } from './photos';
import { useStore } from './store';
import { C, fx, inr } from './theme';

export function Screen({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: 6, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={st.h1}>{title}</Text>
          {sub ? <Text style={st.sub}>{sub}</Text> : null}
        </View>
        {right}
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}>{children}</ScrollView>
    </View>
  );
}

export function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 2 }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{title}</Text>
      {action ? <Pressable onPress={onAction} hitSlop={10}><Text style={{ color: C.pea, fontWeight: '600', fontSize: 14 }}>{action}</Text></Pressable> : null}
    </View>
  );
}

type Tone = 'red' | 'amber' | 'green' | 'teal' | 'grey';
const TONE: Record<Tone, string> = { red: C.red, amber: '#d4900a', green: C.ok, teal: C.pea, grey: '#b8bec6' };

export function Item({ title, sub, subTone, right, onPress, dot, children, last }: { title: string; sub?: string; subTone?: Tone; right?: React.ReactNode; onPress?: () => void; dot?: Tone; children?: React.ReactNode; last?: boolean }) {
  const box = { paddingVertical: 14, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: '#dde1e5' };
  const body = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: TONE[dot] }} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, color: C.ink, fontWeight: '500' }}>{title}</Text>
          {sub ? <Text style={{ fontSize: 14, color: subTone ? TONE[subTone] : C.mute, marginTop: 2 }}>{sub}</Text> : null}
        </View>
        {right}
        {onPress && !right ? <Ionicons name="chevron-forward" size={18} color="#b8bec6" /> : null}
      </View>
      {children ? <View style={{ flexDirection: 'row', gap: 18, marginTop: 10, marginLeft: dot ? 20 : 0 }}>{children}</View> : null}
    </>
  );
  if (!onPress) return <View style={box}>{body}</View>;
  return <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [box, pressed && { opacity: 0.6 }]}>{body}</Pressable>;
}

export function Link({ label, onPress, tone = 'teal' }: { label: string; onPress: () => void; tone?: Tone }) {
  return <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button"><Text style={{ color: TONE[tone], fontWeight: '600', fontSize: 14 }}>{label}</Text></Pressable>;
}

export function Btn({ label, onPress, kind = 'plain', small, disabled }: { label: string; onPress: () => void; kind?: 'plain' | 'pri' | 'warn'; small?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [st.btn, small && st.btnSm, kind === 'pri' && { backgroundColor: C.ink }, disabled && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}>
      <Text style={[st.btnT, small && { fontSize: 14 }, kind === 'pri' && { color: '#fff' }, kind === 'warn' && { color: C.red }]}>{label}</Text>
    </Pressable>
  );
}

export const H2 = ({ children, style }: { children: React.ReactNode; style?: TextStyle }) => <Text style={[{ fontSize: 15, fontWeight: '700', color: C.ink, marginTop: 28, marginBottom: 8 }, style]}>{children}</Text>;
export const Small = ({ children, style }: { children: React.ReactNode; style?: TextStyle }) => <Text style={[{ fontSize: 13, color: C.mute }, style]}>{children}</Text>;
export const Row = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>;

export function Amount({ n }: { n: number }) {
  const { s } = useStore();
  const f = fx(n, s.cur);
  return (
    <View style={{ alignItems: 'flex-end' }}>
      <Text style={{ fontSize: 15, color: C.ink, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{inr(n)}</Text>
      {f ? <Text style={{ fontSize: 12, color: C.mute }}>{f}</Text> : null}
    </View>
  );
}

export function Seg<T extends string | number>({ opts, val, on }: { opts: [T, string][]; val: T; on: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.faint, borderRadius: 10, padding: 3, alignSelf: 'flex-start', flexWrap: 'wrap' }}>
      {opts.map(([v, l]) => (
        <Pressable key={String(v)} onPress={() => on(v)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, backgroundColor: v === val ? '#fff' : 'transparent', ...(v === val ? st.lift : {}) }}>
          <Text style={{ fontSize: 14, fontWeight: v === val ? '700' : '500', color: v === val ? C.ink : C.mute }}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Select({ label, value, options, onChange, placeholder = 'Choose' }: { label: string; value: string; options: string[]; onChange: (v: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ins = useSafeAreaInsets();
  const searchable = options.length > 12;
  const shown = q ? options.filter((o) => o.toLowerCase().includes(q.trim().toLowerCase())) : options;
  const close = () => { setOpen(false); setQ(''); };
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={st.label}>{label}</Text>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${value || placeholder}`}
        style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, height: 50 }}>
        <Text style={{ flex: 1, fontSize: 16, color: value ? C.ink : C.mute }}>{value || placeholder}</Text>
        <Ionicons name="chevron-down" size={18} color={C.mute} />
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.3)' }} onPress={close} />
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: ins.bottom + 12, maxHeight: searchable ? '85%' : '70%', minHeight: searchable ? '60%' : undefined }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: C.ink, padding: 20, paddingBottom: 8 }}>{label}</Text>
          {searchable ? (
            <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
              <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={C.mute} autoCorrect={false} style={[st.input, { backgroundColor: C.faint, borderColor: C.faint }]} />
            </View>
          ) : null}
          <ScrollView keyboardShouldPersistTaps="handled">
            {shown.length === 0 ? <Text style={{ color: C.mute, paddingHorizontal: 20, paddingVertical: 15 }}>No match</Text> : null}
            {shown.map((o) => (
              <Pressable key={o} onPress={() => { onChange(o); close(); }} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 }, pressed && { backgroundColor: C.faint }]}>
                <Text style={{ flex: 1, fontSize: 16, color: C.ink }}>{o}</Text>
                {o === value ? <Ionicons name="checkmark" size={20} color={C.pea} /> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

export function Photos({ label, hint, uris = [], onChange, editable = true }: { label: string; hint?: string; uris?: string[]; onChange?: (u: string[]) => void; editable?: boolean }) {
  const [view, setView] = useState<string | null>(null);
  const add = async (cam: boolean) => { const u = await pickPhotos(cam); if (u.length && onChange) onChange([...uris, ...u].slice(0, 6)); };
  const tile = { width: 84, height: 84, borderRadius: 12 } as const;
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={st.label}>{label}</Text>
      {hint ? <Small style={{ marginTop: -4, marginBottom: 8 }}>{hint}</Small> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {uris.map((u, i) => (
          <Pressable key={u + i} onPress={() => setView(u)}>
            <Image source={{ uri: u }} style={[tile, { backgroundColor: C.faint }]} />
            {editable ? (
              <Pressable onPress={() => onChange?.(uris.filter((_, j) => j !== i))} hitSlop={8} accessibilityLabel="Remove photo"
                style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,.55)', borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={14} color="#fff" />
              </Pressable>
            ) : null}
          </Pressable>
        ))}
        {editable && uris.length < 6 ? (
          <>
            {Platform.OS !== 'web' ? (
              <Pressable onPress={() => add(true)} style={[tile, st.addTile]} accessibilityLabel="Take photo">
                <Ionicons name="camera-outline" size={22} color={C.mute} /><Text style={st.addT}>Camera</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => add(false)} style={[tile, st.addTile]} accessibilityLabel="Add photo from gallery">
              <Ionicons name="image-outline" size={22} color={C.mute} /><Text style={st.addT}>{Platform.OS === 'web' ? 'Add photo' : 'Gallery'}</Text>
            </Pressable>
          </>
        ) : null}
        {!editable && uris.length === 0 ? <Small>No photos yet</Small> : null}
      </View>
      <Modal visible={!!view} transparent animationType="fade" onRequestClose={() => setView(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.92)', justifyContent: 'center' }} onPress={() => setView(null)}>
          {view ? <Image source={{ uri: view }} style={{ width: '100%', height: '80%' }} resizeMode="contain" /> : null}
        </Pressable>
      </Modal>
    </View>
  );
}

export const st = StyleSheet.create({
  h1: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.6 },
  sub: { color: C.mute, fontSize: 15, marginTop: 2 },
  label: { fontSize: 14, color: C.mute, marginBottom: 8, fontWeight: '500' },
  btn: { minHeight: 50, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.faint },
  btnSm: { minHeight: 38, paddingHorizontal: 14, borderRadius: 10 },
  btnT: { fontWeight: '700', color: C.ink, fontSize: 16 },
  lift: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  addTile: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#cfd4da', alignItems: 'center', justifyContent: 'center', gap: 2 },
  addT: { fontSize: 12, color: C.mute },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, color: C.ink },
});
