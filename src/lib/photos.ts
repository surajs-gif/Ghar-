import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export async function pickPhotos(useCamera: boolean): Promise<string[]> {
  try {
    if (useCamera && Platform.OS !== 'web') {
      const p = await ImagePicker.requestCameraPermissionsAsync();
      if (!p.granted) return [];
      const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
      return r.canceled ? [] : r.assets.map((a) => a.uri);
    }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsMultipleSelection: true, selectionLimit: 4 });
    return r.canceled ? [] : r.assets.map((a) => a.uri);
  } catch {
    return [];
  }
}
