import { useRef, useState } from 'react';
import { View, Image, ScrollView, StyleSheet, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radii } from '@/src/theme';

const { width: SCREEN_W } = Dimensions.get('window');

type Props = {
  images: string[];
  height?: number;
  width?: number;
};

export function ImageCarousel({ images, height = 360, width = SCREEN_W }: Props) {
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  return (
    <View style={{ width, height }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        testID="image-carousel"
      >
        {images.map((uri, i) => (
          <View key={`${uri}-${i}`} style={{ width, height }}>
            <Image source={{ uri }} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(26,25,24,0.35)', 'transparent', 'rgba(26,25,24,0.45)']}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ))}
      </ScrollView>
      {images.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {images.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      )}
      {images.length > 1 && (
        <View style={styles.counter} pointerEvents="none">
          <View style={styles.counterPill}>
            {/* eslint-disable-next-line react-native/no-raw-text */}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.accent,
  },
  counter: { position: 'absolute', bottom: 14, right: 14 },
  counterPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: 'rgba(0,0,0,0.4)' },
});
