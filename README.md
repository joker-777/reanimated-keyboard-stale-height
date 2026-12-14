# useAnimatedKeyboard stale height on Android

Repro for [software-mansion/react-native-reanimated#11807](https://github.com/software-mansion/react-native-reanimated/issues/11807).

On Android, `useAnimatedKeyboard().height` misses IME inset changes that
happen without a `WindowInsetsAnimation` while the keyboard stays open:

- a drop to 0 is ignored, so the old height stays;
- a rise from 0 is ignored when the keyboard opened with a zero height.

The app pads its bottom by `useAnimatedKeyboard().height` and shows the
current value on screen.

Versions: Expo SDK 58, React Native 0.88, Reanimated 4.8.0, Worklets 0.14.0.
Tested on a Pixel 9 AVD, API 35, with Gboard 18.4.

## Run

```bash
npm install
npx expo run:android
```

## Steps

Both cases use Gboard's floating mode, so no hardware keyboard is needed.
Check the IME frame at any point with:

```bash
adb shell dumpsys window | grep "type=ime frame"
```

### A: docked → floating keeps the old height

1. Tap the input. The docked keyboard opens and the screen shows a height
   of e.g. 336.
2. In Gboard, open the menu (four squares), swipe to the second page and tap
   **Floating**.
3. `dumpsys` now shows a zero-height IME, e.g.
   `frame=[0,2424][1080,2424] visible=true`.

**Expected:** the height is 0 and the bottom padding is gone.

**Actual:** the height stays at 336 and the input stays pushed up, until the
keyboard is closed.

### B: floating → docked keeps 0

1. With Gboard in floating mode, tap the input. The height is 0, which is
   correct.
2. In Gboard's menu, tap **Floating** again to dock the keyboard.
3. `dumpsys` now shows the docked IME again, e.g.
   `frame=[0,1541][1080,2424]`.

**Expected:** the height is 336 and the input sits above the keyboard.

**Actual:** the height stays at 0 and the docked keyboard covers the input.

## Other triggers

We first hit case A with a hardware keyboard attached, where Gboard shows its
toolbar instead of the keyboard and switching toolbar layouts gives the same
zero-height inset change. That path is harder to reproduce: injected `adb`
key events don't count as hardware keys for Gboard, and the emulator needs
`hw.keyboard=yes` in its AVD config.
