import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';

const { width: SCREEN_W } = Dimensions.get('window');

export default function DestinationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [dest, setDest] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.destination(id).then(setDest).catch(e => console.log(e)).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!dest) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={{ color: colors.text }}>Destination not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: dest.image }} style={styles.heroImage} />
          <LinearGradient
            colors={['rgba(26,25,24,0.4)', 'transparent', 'rgba(26,25,24,0.5)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroNav, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()} testID="dest-back-btn">
              <Ionicons name="chevron-back" size={22} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} testID="dest-share-btn">
              <Ionicons name="heart-outline" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.heroBottom}>
            <View style={styles.heroRating}>
              <Ionicons name="star" size={13} color={colors.accent} />
              <Text style={styles.heroRatingText}>{dest.rating} · Top Rated</Text>
            </View>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>{dest.title}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={styles.location}>{dest.location}</Text>
          </View>

          <View style={styles.metaCards}>
            <View style={styles.metaCard}>
              <Ionicons name="time-outline" size={18} color={colors.secondary} />
              <Text style={styles.metaCardLabel}>Duration</Text>
              <Text style={styles.metaCardValue}>{dest.duration}</Text>
            </View>
            <View style={styles.metaCard}>
              <Ionicons name="leaf-outline" size={18} color={colors.secondary} />
              <Text style={styles.metaCardLabel}>Category</Text>
              <Text style={styles.metaCardValue} numberOfLines={1}>{dest.category}</Text>
            </View>
            <View style={styles.metaCard}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.secondary} />
              <Text style={styles.metaCardLabel}>Trust</Text>
              <Text style={styles.metaCardValue}>Verified</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>About this journey</Text>
          <Text style={styles.description}>{dest.long_description}</Text>

          <Text style={styles.sectionTitle}>Highlights</Text>
          <View style={styles.highlights}>
            {dest.highlights.map((h, i) => (
              <View key={i} style={styles.highlightRow}>
                <View style={styles.highlightDot} />
                <Text style={styles.highlightText}>{h}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Sticky footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <View>
          <Text style={styles.footerLabel}>Starting from</Text>
          <View style={styles.priceRow}>
            <Text style={styles.footerPrice}>₹{dest.price.toLocaleString('en-IN')}</Text>
            <Text style={styles.footerUnit}>/person</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => router.push(`/booking/new?id=${dest.id}`)}
          testID="dest-book-now-btn"
          activeOpacity={0.85}
        >
          <Text style={styles.bookBtnText}>Book Now</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.textOnDark} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  heroWrap: { width: SCREEN_W, height: 360, position: 'relative' },
  heroImage: { width: '100%', height: '100%', backgroundColor: colors.surfaceSoft },
  heroNav: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: spacing.lg, flexDirection: 'row', justifyContent: 'space-between' },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(250,248,245,0.95)',
    alignItems: 'center', justifyContent: 'center',
    ...shadows.soft,
  },
  heroBottom: { position: 'absolute', left: spacing.lg, bottom: spacing.lg, gap: 8 },
  heroRating: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(250,248,245,0.95)',
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radii.pill, alignSelf: 'flex-start',
  },
  heroRatingText: { fontSize: 12, fontWeight: '700', color: colors.text },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 28, fontWeight: '700', color: colors.text, lineHeight: 34 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -8 },
  location: { fontSize: 14, color: colors.textMuted, fontWeight: '500' },
  metaCards: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  metaCard: {
    flex: 1, backgroundColor: colors.surface,
    padding: spacing.md, borderRadius: radii.card,
    alignItems: 'flex-start', gap: 6,
    ...shadows.soft,
  },
  metaCardLabel: { fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  metaCardValue: { fontSize: 13, color: colors.text, fontWeight: '600' },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text, marginTop: spacing.sm },
  description: { fontSize: 14, color: colors.text, lineHeight: 22 },
  highlights: { gap: 10 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  highlightDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  highlightText: { fontSize: 14, color: colors.text, flex: 1 },
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.borderSoft,
    ...shadows.header,
  },
  footerLabel: { fontSize: 11, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2, marginTop: 2 },
  footerPrice: { fontSize: 22, fontWeight: '700', color: colors.primary, fontFamily: fonts.sans },
  footerUnit: { fontSize: 12, color: colors.textMuted },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg, paddingVertical: 14,
    borderRadius: radii.pill,
  },
  bookBtnText: { color: colors.textOnDark, fontWeight: '700', fontSize: 15 },
});
