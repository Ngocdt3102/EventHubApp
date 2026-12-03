import React, { useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationProp, ParamListBase } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

const slides = [
  require('../../assets/images/onboarding-1.png'),
  require('../../assets/images/onboarding-2.png'),
  require('../../assets/images/onboarding-3.png'),
];

const OnboardingScreen = ({ navigation }: { navigation: NavigationProp<ParamListBase> }) => {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const finish = () => navigation.navigate('LoginScreen');

  return (
    <View
      style={styles.screen}
      onTouchStart={({ nativeEvent }) => {
        touchStart.current = nativeEvent.touches.length === 1 ? nativeEvent.touches[0].pageX : null;
      }}
      onTouchEnd={({ nativeEvent }) => {
        const start = touchStart.current;
        touchStart.current = null;
        const end = nativeEvent.changedTouches[0]?.pageX;
        if (start === null || end === undefined) return;
        const distance = end - start;
        if (Math.abs(distance) < 45) return;
        setIndex((current) => Math.max(0, Math.min(slides.length - 1, current - Math.sign(distance))));
      }}
      onTouchCancel={() => { touchStart.current = null; }}
    >
      <Image source={slides[index]} style={styles.image} resizeMode="cover" />
      <SafeAreaView edges={['bottom']} style={styles.controls}>
        <Pressable accessibilityRole="button" onPress={finish} style={styles.button}>
          <Text style={[styles.label, styles.skip]}>Skip</Text>
        </Pressable>
        <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of ${slides.length}`}>
          {slides.map((slide, position) => (
            <Pressable
              key={slide}
              accessibilityRole="button"
              accessibilityLabel={`Show page ${position + 1}`}
              accessibilityState={{ selected: position === index }}
              onPress={() => setIndex(position)}
              style={[styles.dot, position === index && styles.activeDot]}
            />
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => index === slides.length - 1 ? finish() : setIndex(index + 1)}
          style={styles.button}
        >
          <Text style={styles.label}>Next</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.primary,
    ...Platform.select({ web: { touchAction: 'pan-y pinch-zoom' } }),
  },
  image: { width: '100%', height: '100%' },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: { padding: 10, borderRadius: 10 },
  label: { color: colors.white, fontFamily: fontFamilies.medium, fontSize: 18 },
  skip: { color: colors.gray2 },
  dots: { flexDirection: 'row', gap: 10 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#C2C4E5' },
  activeDot: { backgroundColor: colors.white },
});

export default OnboardingScreen;
