import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';

export default function SharedWishlistView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<{ name: string; destinations: Destination[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.wishlist(id)
      .then(setData)
      .catch(() => setError('This wishlist link is invalid or expired.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Hero banner */}
      <View style={styles.banner}>
        <LinearGradient colors={[colors.secondary, colors.secondaryLight]} style={StyleSheet.absoluteFill} />
        <View style={[styles.bannerMotif, { top: -30, right: -20 }]} />
        <View style={[styles.bannerMotif, { bottom: -40, left: -10, opacity: 0.12 }]} />

        <View style={styles.bannerTopRow}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} testID="wishlist-back">
            <Ionicons name="chevron-back" size={22} color={colors.textOnDark} />
          </TouchableOpacity>
          <View style={styles.shareTag}>
            <Ionicons name="share-social" size={11} color={colors.accent} />
            <Text style={styles.shareTagText}>Shared wishlist</Text>
          </View>
        </View>

        <Text style={styles.bannerKicker}>A CreadX traveler shared</Text>
        <Text style={styles.bannerTitle} testID="wishlist-name">
          {loading ? 'Loading...' : (data?.name ?? 'Wishlist')}
        </Text>
        {data && (
          <Text style={styles.bannerSub}>{data.destinations.length} dream {data.destinations.length === 1 ? 'destination' : 'destinations'} curated for you</Text>
        )}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="warning-outline" size={32} color={colors.textMuted} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={() => router.replace('/(tabs)')} testID="wishlist-explore">
            <Text style={styles.exploreText}>Explore CreadX</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {data!.destinations.map((d, i) => (
            <TouchableOpacity
              key={d.id}
              activeOpacity={0.9}
              style={styles.card}
              onPress={() => router.push(`/destination/${d.id}`)}
              testID={`wishlist-card-${d.id}`}
            >
              <Image source={{ uri: d.image }} style={styles.cardImg} />
              <LinearGradient colors={['transparent', 'rgba(26,25,24,0.85)']} style={styles.cardOverlay} />
              <View style={styles.cardNum}>
                <Text style={styles.cardNumText}>{String(i + 1).padStart(2, '0')}</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{d.title}</Text>
                <View style={styles.cardMetaRow}>
                  <Ionicons name="location" size={11} color={colors.accentSoft} />
                  <Text style={styles.cardLoc}>{d.location}</Text>
                  <View style={styles.dotSep} />
                  <Ionicons name="star" size={11} color={colors.accent} />
                  <Text style={styles.cardRating}>{d.rating}</Text>
                </View>
                <Text style={styles.cardPrice}>₹{d.price.toLocaleString('en-IN')}<Text style={styles.cardPriceUnit}> /person</Text></Text>
              </View>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.cta}
            onPress={() => router.replace('/(tabs)')}
            testID="wishlist-build-own"
          >
            <Ionicons name="leaf" size={16} color={colors.primary} />
            <Text style={styles.ctaText}>Build your own wishlist on CreadX</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  banner: { padding: spacing.lg, paddingBottom: spacing.xl, overflow: 'hidden' },
  bannerMotif: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: colors.accent, opacity: 0.12 },
  bannerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  shareTag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill },
  shareTagText: { fontSize: 11, color: colors.textOnDark, fontWeight: '600' },
  bannerKicker: { fontSize: 12, color: 'rgba(255,255,255,0.75)', fontFamily: fonts.serif, fontStyle: 'italic' },
  bannerTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '700', color: colors.textOnDark, marginTop: 4 },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  center: { alignItems: 'center', padding: spacing.xl, gap: spacing.md },
  errorText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  exploreBtn: { paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radii.pill, backgroundColor: colors.primary, marginTop: spacing.sm },
  exploreText: { color: colors.textOnDark, fontWeight: '600' },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  card: { borderRadius: radii.card, overflow: 'hidden', height: 220, position: 'relative', ...shadows.card },
  cardImg: { width: '100%', height: '100%', backgroundColor: colors.surfaceSoft },
  cardOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  cardNum: {
    position: 'absolute', top: 14, left: 14,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(250,248,245,0.95)',
    alignItems: 'center', justifyContent: 'center',
  },
  cardNumText: { fontFamily: fonts.serif, fontSize: 13, fontWeight: '700', color: colors.text },
  cardInfo: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, gap: 3 },
  cardTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '700', color: colors.textOnDark },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  cardLoc: { fontSize: 11, color: colors.accentSoft, fontWeight: '500' },
  dotSep: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'rgba(255,255,255,0.5)', marginHorizontal: 2 },
  cardRating: { fontSize: 11, color: colors.textOnDark, fontWeight: '600' },
  cardPrice: { fontSize: 14, color: colors.textOnDark, fontWeight: '700', marginTop: 4 },
  cardPriceUnit: { fontSize: 11, color: colors.accentSoft, fontWeight: '500' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.primary, marginTop: spacing.sm },
  ctaText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
});
