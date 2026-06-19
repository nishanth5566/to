import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';
import { useSaved } from '@/src/store/saved';

const REGIONS = [
  { key: 'all', label: 'All' },
  { key: 'south', label: 'South' },
  { key: 'northeast', label: 'North East' },
];
const PRICE_BUCKETS = [
  { key: 'all', label: 'Any ₹' },
  { key: 'low', label: 'Under ₹20K' },
  { key: 'mid', label: '₹20K–30K' },
  { key: 'high', label: '₹30K+' },
];

function bucket(p: number) {
  if (p < 20000) return 'low';
  if (p < 30000) return 'mid';
  return 'high';
}

export default function SavedScreen() {
  const router = useRouter();
  const { ids, toggle } = useSaved();
  const [all, setAll] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState('all');
  const [price, setPrice] = useState('all');
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api.destinations();
      setAll(data);
    } catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const saved = all.filter(d => ids.includes(d.id));
  const filtered = saved.filter(d => {
    if (region !== 'all' && d.region !== region) return false;
    if (price !== 'all' && bucket(d.price) !== price) return false;
    return true;
  });
  const activeFilters = (region !== 'all' ? 1 : 0) + (price !== 'all' ? 1 : 0);

  const handleShare = async () => {
    if (filtered.length === 0) return;
    setSharing(true);
    setShareNote(null);
    try {
      const wl = await api.createWishlist({
        destination_ids: filtered.map(d => d.id),
        name: filtered.length === 1 ? filtered[0].title : `${filtered.length} dream trips`,
      });
      const base = process.env.EXPO_PUBLIC_BACKEND_URL ?? '';
      const url = `${base}/wishlist/${wl.id}`;
      const message = `Check out my CreadX wishlist — ${filtered.length} hand-picked journey${filtered.length > 1 ? 's' : ''} across South India & the North East 🌿\n${url}`;
      if (Platform.OS === 'web') {
        await Clipboard.setStringAsync(url);
        setShareNote('Link copied! Paste it anywhere to share.');
      } else {
        await Share.share({ message, url, title: 'My CreadX wishlist' });
      }
    } catch (e) {
      console.log('share error', e);
      setShareNote('Could not create share link. Try again.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()} testID="saved-back-btn">
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Saved Destinations</Text>
        <TouchableOpacity
          style={[styles.iconBtn, saved.length === 0 && { opacity: 0.4 }]}
          onPress={handleShare}
          disabled={saved.length === 0 || sharing}
          testID="saved-share-btn"
        >
          {sharing
            ? <ActivityIndicator size="small" color={colors.primary} />
            : <Ionicons name="share-social-outline" size={20} color={colors.primary} />
          }
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : saved.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="bookmark-outline" size={32} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.emptyDesc}>Tap the heart on any destination to keep it here for later.</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => router.replace('/(tabs)')} testID="saved-discover-btn">
            <Text style={styles.emptyBtnText}>Discover destinations</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Filters */}
          <View style={styles.filtersWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {REGIONS.map(r => {
                const active = r.key === region;
                return (
                  <TouchableOpacity
                    key={r.key}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setRegion(r.key)}
                    testID={`saved-region-${r.key}`}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{r.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {PRICE_BUCKETS.map(p => {
                const active = p.key === price;
                return (
                  <TouchableOpacity
                    key={p.key}
                    style={[styles.chip, styles.chipAlt, active && styles.chipAltActive]}
                    onPress={() => setPrice(p.key)}
                    testID={`saved-price-${p.key}`}
                  >
                    <Text style={[styles.chipText, active && styles.chipAltActiveText]}>{p.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {activeFilters > 0 && (
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => { setRegion('all'); setPrice('all'); }}
                testID="saved-clear-filters"
              >
                <Ionicons name="close-circle" size={14} color={colors.primary} />
                <Text style={styles.clearText}>Clear ({activeFilters})</Text>
              </TouchableOpacity>
            )}
          </View>

          {shareNote && (
            <View style={styles.shareNote} testID="saved-share-note">
              <Ionicons name="link" size={14} color={colors.secondary} />
              <Text style={styles.shareNoteText}>{shareNote}</Text>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {filtered.length === 0 ? (
              <Text style={styles.muted}>No saved destinations match these filters.</Text>
            ) : (
              filtered.map(d => (
                <TouchableOpacity
                  key={d.id}
                  style={styles.card}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/destination/${d.id}`)}
                  testID={`saved-card-${d.id}`}
                >
                  <Image source={{ uri: d.image }} style={styles.cardImg} />
                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle}>{d.title}</Text>
                    <View style={styles.row}>
                      <Ionicons name="location-outline" size={12} color={colors.textMuted} />
                      <Text style={styles.cardLoc}>{d.location}</Text>
                    </View>
                    <View style={styles.row}>
                      <Ionicons name="star" size={12} color={colors.accent} />
                      <Text style={styles.cardMeta}>{d.rating}</Text>
                      <View style={styles.dot} />
                      <Text style={styles.cardMeta}>{d.duration}</Text>
                    </View>
                    <Text style={styles.cardPrice}>₹{d.price.toLocaleString('en-IN')}<Text style={styles.cardPriceUnit}> /person</Text></Text>
                  </View>
                  <TouchableOpacity
                    style={styles.heartBtn}
                    onPress={() => toggle(d.id)}
                    testID={`saved-remove-${d.id}`}
                  >
                    <Ionicons name="heart" size={20} color={colors.primary} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  filtersWrap: { gap: 4, paddingTop: spacing.sm },
  chipsRow: { paddingHorizontal: spacing.lg, gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14, height: 34, borderRadius: radii.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  chipActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  chipAlt: { backgroundColor: 'transparent' },
  chipAltActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  chipTextActive: { color: colors.textOnDark, fontWeight: '600' },
  chipAltActiveText: { color: colors.primaryDark, fontWeight: '700' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginLeft: spacing.lg, paddingVertical: 6 },
  clearText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  shareNote: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginHorizontal: spacing.lg, marginTop: spacing.sm,
    paddingHorizontal: spacing.md, paddingVertical: 10,
    borderRadius: radii.md, backgroundColor: colors.status.confirmedBg,
  },
  shareNoteText: { flex: 1, fontSize: 12, color: colors.secondary, fontWeight: '500' },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  muted: { color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: spacing.lg },
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radii.card, overflow: 'hidden', ...shadows.card },
  cardImg: { width: 110, height: 130, backgroundColor: colors.surfaceSoft },
  cardBody: { flex: 1, padding: spacing.md, gap: 3 },
  cardTitle: { fontFamily: fonts.serif, fontSize: 16, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  cardLoc: { fontSize: 12, color: colors.textMuted },
  cardMeta: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textMuted, marginHorizontal: 2 },
  cardPrice: { fontSize: 15, color: colors.primary, fontWeight: '700', marginTop: 6 },
  cardPriceUnit: { fontSize: 11, color: colors.textMuted, fontWeight: '500' },
  heartBtn: { padding: spacing.md },
  emptyWrap: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, gap: spacing.sm },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.status.confirmedBg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  emptyDesc: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 19 },
  emptyBtn: { marginTop: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radii.pill, backgroundColor: colors.primary },
  emptyBtnText: { color: colors.textOnDark, fontWeight: '600', fontSize: 13 },
});
