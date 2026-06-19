import { useRef, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, fonts, radii, spacing } from '@/src/theme';

const { width: SCREEN_W } = Dimensions.get('window');

type GalleryItem = string | { url: string; by?: string };

type Props = {
  images: GalleryItem[];
  height?: number;
  width?: number;
};

function asItem(g: GalleryItem) {
  return typeof g === 'string' ? { url: g } : g;
}

export function ImageCarousel({ images, height = 360, width = SCREEN_W }: Props) {
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const items = images.map(asItem);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  const current = items[index];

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
        {items.map((it, i) => (
          <View key={`${it.url}-${i}`} style={{ width, height }}>
            <Image source={{ uri: it.url }} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(26,25,24,0.35)', 'transparent', 'rgba(26,25,24,0.55)']}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ))}
      </ScrollView>
      {items.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {items.map((_, i) => (
            <View key={i} testID={`carousel-dot-${i}`} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
      {current?.by && (
        <View style={styles.caption} pointerEvents="none">
          <View style={styles.captionPill}>
            <Text style={styles.captionText}>Curated by {current.by}</Text>
          </View>
          <View style={styles.counterPill}>
            <Text style={styles.counterText}>{index + 1} / {items.length}</Text>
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
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { width: 18, backgroundColor: colors.accent },
  caption: {
    position: 'absolute',
    bottom: 38,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  captionPill: {
    backgroundColor: 'rgba(26,25,24,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    maxWidth: '70%',
  },
  captionText: { fontSize: 11, color: colors.textOnDark, fontFamily: fonts.serif, fontStyle: 'italic' },
  counterPill: {
    backgroundColor: 'rgba(26,25,24,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  counterText: { fontSize: 11, color: colors.textOnDark, fontWeight: '600' },
});
