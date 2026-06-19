import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';
import { useSaved } from '@/src/store/saved';

const CATEGORIES = ['All', 'Family Packages', 'Weekend Getaways', 'Honeymoon', 'Adventure'];
const { width: SCREEN_W } = Dimensions.get('window');

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { has, toggle } = useSaved();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [recommended, setRecommended] = useState<Destination[]>([]);
  const [trending, setTrending] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [rec, tre] = await Promise.all([
        api.destinations({ recommended: true, category }),
        api.destinations({ trending: true }),
      ]);
      setRecommended(rec);
      setTrending(tre);
    } catch (e) {
      console.log('home load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  const filteredRec = search
    ? recommended.filter(d => d.title.toLowerCase().includes(search.toLowerCase()) || d.location.toLowerCase().includes(search.toLowerCase()))
    : recommended;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting} testID="home-greeting">{greeting()} 🌿</Text>
            <Text style={styles.title}>Where to next,{'\n'}family?</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn} testID="home-notifications-btn">
            <Ionicons name="notifications-outline" size={20} color={colors.text} />
            <View style={styles.bellDot} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations, packages..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            testID="home-search-input"
          />
        </View>

        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={styles.chipsScroller}
        >
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
                testID={`home-chip-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : (
          <>
            {/* Recommended */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recommended for You</Text>
              <TouchableOpacity testID="home-recommended-see-all">
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {filteredRec.length === 0 ? (
              <Text style={styles.empty}>No journeys here yet. Try another category.</Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recScroll}
                snapToInterval={SCREEN_W * 0.62 + spacing.md}
                decelerationRate="fast"
              >
                {filteredRec.map((d) => (
                  <TouchableOpacity
                    key={d.id}
                    style={styles.recCard}
                    activeOpacity={0.9}
                    onPress={() => router.push(`/destination/${d.id}`)}
                    testID={`home-rec-card-${d.id}`}
                  >
                    <Image source={{ uri: d.image }} style={styles.recImage} />
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={11} color={colors.accent} />
                      <Text style={styles.ratingText}>{d.rating}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.heartBadge}
                      onPress={(e) => { e.stopPropagation?.(); toggle(d.id); }}
                      testID={`home-save-${d.id}`}
                    >
                      <Ionicons name={has(d.id) ? 'heart' : 'heart-outline'} size={16} color={has(d.id) ? colors.primary : colors.text} />
                    </TouchableOpacity>
                    <View style={styles.recBody}>
                      <Text style={styles.recTitle} numberOfLines={1}>{d.title}</Text>
                      <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={12} color={colors.textMuted} />
                        <Text style={styles.recLocation} numberOfLines={1}>{d.location}</Text>
                      </View>
                      <Text style={styles.recDesc} numberOfLines={2}>{d.description}</Text>
                      <View style={styles.recFooter}>
                        <Text style={styles.recPrice}>₹{d.price.toLocaleString('en-IN')}</Text>
                        <Text style={styles.recPriceUnit}>/person</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Trending */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Trending Destinations</Text>
              <TouchableOpacity testID="home-trending-see-all">
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendScroll}
            >
              {trending.map((d) => (
                <TouchableOpacity
                  key={d.id}
                  style={styles.trendCard}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/destination/${d.id}`)}
                  testID={`home-trend-card-${d.id}`}
                >
                  <Image source={{ uri: d.image }} style={styles.trendImage} />
                  <LinearGradient
                    colors={['transparent', 'rgba(26, 25, 24, 0.85)']}
                    style={styles.trendOverlay}
                  >
                    <Text style={styles.trendTitle} numberOfLines={1}>{d.title}</Text>
                    <View style={styles.locationRow}>
                      <Ionicons name="location" size={11} color={colors.accentSoft} />
                      <Text style={styles.trendLocation} numberOfLines={1}>{d.location}</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Cultural promise banner */}
            <View style={styles.promiseCard}>
              <View style={styles.promiseIconWrap}>
                <Ionicons name="shield-checkmark" size={22} color={colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.promiseTitle}>Verified Local Agents</Text>
                <Text style={styles.promiseDesc}>Every guide is hand-verified. Every review is earned, never bought.</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  greeting: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted, marginBottom: 4 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, color: colors.text, fontWeight: '600' },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  bellDot: { position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radii.pill,
    gap: 10,
    ...shadows.soft,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, fontFamily: fonts.sans, paddingVertical: 0 },
  chipsScroller: { marginTop: spacing.md },
  chipsRow: { paddingHorizontal: spacing.lg, gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chipActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  chipTextActive: { color: colors.textOnDark, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 20, color: colors.text, fontWeight: '600' },
  seeAll: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  empty: { paddingHorizontal: spacing.lg, color: colors.textMuted, fontStyle: 'italic' },
  recScroll: { paddingHorizontal: spacing.lg, gap: spacing.md },
  recCard: {
    width: SCREEN_W * 0.62,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    overflow: 'hidden',
    ...shadows.card,
  },
  recImage: { width: '100%', height: 200, backgroundColor: colors.surfaceSoft },
  ratingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    ...shadows.soft,
  },
  heartBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(250,248,245,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  ratingText: { fontSize: 12, fontWeight: '700', color: colors.text },
  recBody: { padding: spacing.md, gap: 6 },
  recTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.text, fontWeight: '600' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  recLocation: { fontSize: 12, color: colors.textMuted },
  recDesc: { fontSize: 12, color: colors.textMuted, lineHeight: 17, marginTop: 2 },
  recFooter: { flexDirection: 'row', alignItems: 'baseline', marginTop: 6, gap: 2 },
  recPrice: { fontSize: 16, fontWeight: '700', color: colors.primary, fontFamily: fonts.sans },
  recPriceUnit: { fontSize: 11, color: colors.textMuted },
  trendScroll: { paddingHorizontal: spacing.lg, gap: 12 },
  trendCard: { width: 160, height: 220, borderRadius: radii.card, overflow: 'hidden', ...shadows.card },
  trendImage: { width: '100%', height: '100%', backgroundColor: colors.surfaceSoft },
  trendOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    paddingTop: 40,
    gap: 4,
  },
  trendTitle: { fontFamily: fonts.serif, fontSize: 15, color: colors.textOnDark, fontWeight: '600' },
  trendLocation: { fontSize: 11, color: colors.accentSoft },
  promiseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radii.card,
    gap: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
    ...shadows.soft,
  },
  promiseIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.status.confirmedBg,
    alignItems: 'center', justifyContent: 'center',
  },
  promiseTitle: { fontFamily: fonts.serif, fontSize: 15, color: colors.text, fontWeight: '600', marginBottom: 2 },
  promiseDesc: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
});
