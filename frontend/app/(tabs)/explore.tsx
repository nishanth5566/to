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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Place } from '@/src/api';

const REGIONS = [
  { key: 'all', label: 'All Regions' },
  { key: 'south', label: 'South India' },
  { key: 'northeast', label: 'North East' },
];
const VIBES = ['All Vibes', 'Family Packages', 'Honeymoon', 'Adventure', 'Weekend Getaways'];
const PRICES = [
  { key: 'all', label: 'Any Price' },
  { key: 'budget', label: '₹ Budget' },
  { key: 'mid', label: '₹₹ Mid' },
  { key: 'premium', label: '₹₹₹ Premium' },
];

export default function ExploreScreen() {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('all');
  const [vibe, setVibe] = useState('All Vibes');
  const [priceBand, setPriceBand] = useState('all');
  const [places, setPlaces] = useState<Place[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.places();
      setPlaces(data);
    } catch (e) {
      console.log('explore load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleLike = async (id: string) => {
    if (likedIds.has(id)) return;
    setLikedIds(prev => new Set(prev).add(id));
    setPlaces(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
    try { await api.likePlace(id); } catch (e) { console.log('like error', e); }
  };

  const filtered = places.filter(p => {
    if (search && !(p.title.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase()))) return false;
    if (region !== 'all' && p.region !== region) return false;
    if (vibe !== 'All Vibes' && p.vibe !== vibe) return false;
    if (priceBand !== 'all' && p.price_band !== priceBand) return false;
    return true;
  });

  const activeFilters = (region !== 'all' ? 1 : 0) + (vibe !== 'All Vibes' ? 1 : 0) + (priceBand !== 'all' ? 1 : 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Explore Places</Text>
          <Text style={styles.subtitle}>Discover locations shared by travelers & agents</Text>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search places..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            testID="explore-search-input"
          />
        </View>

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
                  testID={`explore-region-${r.key}`}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{r.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {VIBES.map(v => {
              const active = v === vibe;
              return (
                <TouchableOpacity
                  key={v}
                  style={[styles.chip, styles.chipAlt, active && styles.chipAltActive]}
                  onPress={() => setVibe(v)}
                  testID={`explore-vibe-${v.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <Text style={[styles.chipText, active && styles.chipAltActiveText]}>{v}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {PRICES.map(p => {
              const active = p.key === priceBand;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.chip, styles.chipAlt, active && styles.chipAltActive]}
                  onPress={() => setPriceBand(p.key)}
                  testID={`explore-price-${p.key}`}
                >
                  <Text style={[styles.chipText, active && styles.chipAltActiveText]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {activeFilters > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => { setRegion('all'); setVibe('All Vibes'); setPriceBand('all'); }}
              testID="explore-clear-filters"
            >
              <Ionicons name="close-circle" size={14} color={colors.primary} />
              <Text style={styles.clearText}>Clear filters ({activeFilters})</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : filtered.length === 0 ? (
          <Text style={styles.empty}>No places match these filters. Try clearing them.</Text>
        ) : (
          <View style={styles.cardsWrap}>
            {filtered.map((p) => {
              const liked = likedIds.has(p.id);
              return (
                <View key={p.id} style={styles.card} testID={`explore-place-card-${p.id}`}>
                  <View style={styles.cardImageWrap}>
                    <Image source={{ uri: p.image }} style={styles.cardImage} />
                    <LinearGradient
                      colors={['transparent', 'rgba(26,25,24,0.55)']}
                      style={styles.cardOverlay}
                    />
                    <View style={styles.locationPill}>
                      <Ionicons name="location" size={12} color={colors.textOnDark} />
                      <Text style={styles.locationPillText}>{p.location}</Text>
                    </View>
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle}>{p.title}</Text>
                    <Text style={styles.cardDesc}>{p.description}</Text>
                    <View style={styles.cardFooter}>
                      <View style={styles.agentRow}>
                        <Text style={styles.agentName}>{p.agent_name}</Text>
                        <View style={styles.agentDot} />
                        <Text style={styles.agentRole}>{p.agent_role}</Text>
                      </View>
                      <View style={styles.statsRow}>
                        <TouchableOpacity
                          style={styles.statBtn}
                          onPress={() => handleLike(p.id)}
                          testID={`explore-like-${p.id}`}
                        >
                          <Ionicons
                            name={liked ? 'heart' : 'heart-outline'}
                            size={18}
                            color={liked ? colors.primary : colors.textMuted}
                          />
                          <Text style={styles.statText}>{p.likes}</Text>
                        </TouchableOpacity>
                        <View style={styles.statBtn}>
                          <Ionicons name="chatbubble-outline" size={16} color={colors.textMuted} />
                          <Text style={styles.statText}>{p.comments}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 26, color: colors.text, fontWeight: '600', marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textMuted },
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
  searchInput: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 0 },
  filtersWrap: { marginTop: spacing.md, gap: 6 },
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
  empty: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, color: colors.textMuted, fontStyle: 'italic' },
  cardsWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    overflow: 'hidden',
    ...shadows.card,
  },
  cardImageWrap: { width: '100%', height: 280, position: 'relative' },
  cardImage: { width: '100%', height: '100%', backgroundColor: colors.surfaceSoft },
  cardOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  locationPill: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(26,25,24,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  locationPillText: { fontSize: 12, color: colors.textOnDark, fontWeight: '500' },
  cardBody: { padding: spacing.md, gap: 6 },
  cardTitle: { fontFamily: fonts.serif, fontSize: 19, color: colors.text, fontWeight: '600' },
  cardDesc: { fontSize: 13, color: colors.textMuted, lineHeight: 19, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  agentRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  agentName: { fontSize: 12, color: colors.text, fontWeight: '600' },
  agentDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textMuted },
  agentRole: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
});
