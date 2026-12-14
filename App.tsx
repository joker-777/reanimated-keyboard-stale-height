import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import Animated, {
  useAnimatedKeyboard,
  useAnimatedReaction,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export default function App() {
  const keyboard = useAnimatedKeyboard();
  const [height, setHeight] = useState(0);

  useAnimatedReaction(
    () => Math.round(keyboard.height.value),
    (value) => scheduleOnRN(setHeight, value),
  );

  const style = useAnimatedStyle(() => ({
    paddingBottom: keyboard.height.value,
  }));

  return (
    <Animated.View style={[styles.container, style]}>
      <Text style={styles.label}>
        useAnimatedKeyboard().height: {height}
      </Text>
      <TextInput style={styles.input} placeholder="type" />
      <StatusBar style="auto" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: '#fff',
  },
  label: {
    padding: 16,
    fontSize: 16,
  },
  input: {
    margin: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
  },
});
