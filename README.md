# useAnimatedKeyboard stale height on Android

Repro for [software-mansion/react-native-reanimated#11807](https://github.com/software-mansion/react-native-reanimated/issues/11807).

On Android, `useAnimatedKeyboard().height` keeps its last non-zero value when
the IME inset drops to 0 without a `WindowInsetsAnimation` while the keyboard
is open.

The app pads its bottom by `useAnimatedKeyboard().height` and shows the
current value on screen.

Versions: Expo SDK 58, React Native 0.88, Reanimated 4.8.0, Worklets 0.14.0.

## Run

```bash
npm install
npx expo run:android
```

## Steps

It needs Gboard with a hardware keyboard attached. The Android emulator
attaches the host keyboard by default (Pixel 9 AVD, API 35 was used).
Injected `adb shell input` key events do not count as hardware keys for
Gboard, so type on the real keyboard.

1. Tap the input. Gboard shows its hardware-keyboard toolbar.
2. Change the toolbar layout while the input stays focused, e.g. ≡ →
   "Switch to horizontal toolbar" and back to the floating (vertical)
   toolbar, or go from the on-screen keyboard to the toolbar by typing on the
   hardware keyboard.
3. Check the IME frame:

   ```bash
   adb shell dumpsys window | grep "type=ime frame"
   ```

   It shows a zero-height IME, e.g. `frame=[0,2424][1080,2424]`.

**Expected:** the height on screen is 0 and the bottom padding is gone.

**Actual:** the height keeps its previous non-zero value (e.g. 88) until the
keyboard is closed.

It may take a few layout switches before the height gets stuck.
