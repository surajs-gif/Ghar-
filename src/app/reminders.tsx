import { ScrollView, Text, View } from 'react-native';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Seg, st } from '../lib/ui';

export default function Reminders() {
  const { s, setMe } = useStore();
  const sc = s.sched;
  const Block = ({ label, children }: { label: string; children: React.ReactNode }) => <View style={{ marginBottom: 24 }}><Text style={st.label}>{label}</Text>{children}</View>;
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: C.mute, fontSize: 15, marginBottom: 24 }}>Ghar Desk messages your tenants for you. Rent is due on the 5th.</Text>
      <Block label="Before the due date"><Seg opts={[[0, 'Off'], [1, '1 day'], [3, '3 days'], [5, '5 days']]} val={sc.before} on={(v) => setMe((a) => { a.sched.before = v; })} /></Block>
      <Block label="On the due date"><Seg opts={[[1, 'On'], [0, 'Off']]} val={sc.onDay ? 1 : 0} on={(v) => setMe((a) => { a.sched.onDay = !!v; })} /></Block>
      <Block label="If still unpaid after"><Seg opts={[[0, 'Off'], [2, '2 days'], [5, '5 days'], [7, '7 days']]} val={sc.after} on={(v) => setMe((a) => { a.sched.after = v; })} /></Block>
      <Block label="Send by"><Seg opts={[['WhatsApp', 'WhatsApp'], ['SMS', 'SMS'], ['Email', 'Email']]} val={sc.channel} on={(v) => setMe((a) => { a.sched.channel = v as typeof sc.channel; })} /></Block>
      <Text style={{ color: C.mute, fontSize: 13 }}>Reminders stop as soon as you mark rent received or your tenant says it's paid.</Text>
    </ScrollView>
  );
}
