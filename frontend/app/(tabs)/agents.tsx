import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Agent } from '@/src/api';

const FILTERS = ['All', 'Family', 'Adventure', 'Luxury', 'Hindi', 'English'];

export default function AgentsScreen() {
  const [filter, setFilter] = useState('All');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<Agent | null>(null);

  const load = useCallback(async () => {
    try {
      const all = await api.agents();
      setAgents(all);
    } catch (e) {
      console.log('agents load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = agents.filter(a => {
    if (filter === 'All') return true;
    if (['Hindi', 'English'].includes(filter)) return a.languages.includes(filter);
    return a.categories.includes(filter);
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Nearby Agents</Text>
          <Text style={styles.subtitle}>Connect with verified local travel experts</Text>
        </View>

        {/* Map preview */}
        <View style={styles.mapPreview} testID="agents-map-preview">
          <LinearGradient
            colors={['#E8E1D9', '#F4EFE8', '#FAF8F5']}
            style={StyleSheet.absoluteFill}
          />
          {/* Decorative dotted path */}
          <View style={[styles.mapDot, { top: 30, left: 30 }]} />
          <View style={[styles.mapDot, { top: 80, left: 120 }]} />
          <View style={[styles.mapDot, { top: 120, left: 220 }]} />
          <View style={[styles.mapDot, { top: 50, right: 50 }]} />
          <View style={styles.mapCenterPin}>
            <View style={styles.mapPinRing}>
              <Ionicons name="location" size={22} color={colors.primary} />
            </View>
            <Text style={styles.mapLabel}>Your location • Map view</Text>
          </View>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={styles.chipsScroller}
        >
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.chip, active && styles.chipActive]}
                testID={`agents-filter-${f.toLowerCase()}`}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : filtered.length === 0 ? (
          <Text style={styles.empty}>No agents match this filter.</Text>
        ) : (
          <View style={styles.cardsWrap}>
            {filtered.map((a) => (
              <View key={a.id} style={styles.agentCard} testID={`agent-card-${a.id}`}>
                <Image source={{ uri: a.avatar }} style={styles.avatar} />
                <View style={styles.agentInfo}>
                  <View style={styles.agentNameRow}>
                    <Text style={styles.agentName}>{a.name}</Text>
                    {a.verified && (
                      <Ionicons name="shield-checkmark" size={14} color={colors.secondary} />
                    )}
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="star" size={12} color={colors.accent} />
                    <Text style={styles.metaText}>{a.rating}</Text>
                    <View style={styles.metaDot} />
                    <Ionicons name="location-outline" size={12} color={colors.textMuted} />
                    <Text style={styles.metaText}>{a.distance} km</Text>
                  </View>
                  <Text style={styles.specialty}>{a.specialty}</Text>
                  <Text style={styles.languages}>{a.languages.join(' · ')}</Text>
                </View>
                <TouchableOpacity
                  style={styles.connectBtn}
                  onPress={() => setSelected(a)}
                  testID={`agent-connect-${a.id}`}
                  activeOpacity={0.85}
                >
                  <Ionicons name="chatbubble-ellipses" size={14} color={colors.textOnDark} />
                  <Text style={styles.connectText}>Connect</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Agent Detail Bottom Sheet */}
      <Modal visible={!!selected} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <TouchableOpacity
          style={styles.sheetBackdrop}
          activeOpacity={1}
          onPress={() => setSelected(null)}
        />
        <View style={styles.sheet} testID="agent-detail-sheet">
          <View style={styles.sheetHandle} />
          {selected && (
            <>
              <View style={styles.sheetHeader}>
                <Image source={{ uri: selected.avatar }} style={styles.sheetAvatar} />
                <View style={{ flex: 1 }}>
                  <View style={styles.agentNameRow}>
                    <Text style={styles.sheetName}>{selected.name}</Text>
                    <Ionicons name="shield-checkmark" size={16} color={colors.secondary} />
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="star" size={13} color={colors.accent} />
                    <Text style={styles.metaText}>{selected.rating} rating</Text>
                    <View style={styles.metaDot} />
                    <Text style={styles.metaText}>{selected.distance} km away</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.sheetBio}>{selected.bio}</Text>
              <View style={styles.sheetSection}>
                <Text style={styles.sheetLabel}>Specialty</Text>
                <Text style={styles.sheetValue}>{selected.specialty}</Text>
              </View>
              <View style={styles.sheetSection}>
                <Text style={styles.sheetLabel}>Languages</Text>
                <View style={styles.langRow}>
                  {selected.languages.map(l => (
                    <View key={l} style={styles.langPill}>
                      <Text style={styles.langText}>{l}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={styles.sheetActions}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnOutline]}
                  onPress={() => Linking.openURL(`tel:${selected.phone.replace(/\s+/g, '')}`)}
                  testID="agent-call-btn"
                >
                  <Ionicons name="call" size={16} color={colors.primary} />
                  <Text style={[styles.actionText, { color: colors.primary }]}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnFilled]}
                  onPress={() => Linking.openURL(`sms:${selected.phone.replace(/\s+/g, '')}`)}
                  testID="agent-message-btn"
                >
                  <Ionicons name="chatbubble-ellipses" size={16} color={colors.textOnDark} />
                  <Text style={[styles.actionText, { color: colors.textOnDark }]}>Message</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 26, color: colors.text, fontWeight: '600', marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textMuted },
  mapPreview: {
    height: 180,
    marginHorizontal: spacing.lg,
    borderRadius: radii.card,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  mapDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent, opacity: 0.7 },
  mapCenterPin: { alignItems: 'center', gap: 8 },
  mapPinRing: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.card,
  },
  mapLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  chipsScroller: { marginTop: spacing.lg },
  chipsRow: { paddingHorizontal: spacing.lg, gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 16, height: 36, borderRadius: radii.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  chipActive: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  chipTextActive: { color: colors.textOnDark, fontWeight: '600' },
  empty: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, color: colors.textMuted, fontStyle: 'italic' },
  cardsWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  agentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.card,
    gap: spacing.md,
    ...shadows.card,
  },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.surfaceSoft },
  agentInfo: { flex: 1, gap: 3 },
  agentNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  agentName: { fontFamily: fonts.serif, fontSize: 16, fontWeight: '600', color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  metaText: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textMuted, marginHorizontal: 2 },
  specialty: { fontSize: 12, color: colors.primary, fontWeight: '600', marginTop: 3 },
  languages: { fontSize: 11, color: colors.textMuted },
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  connectText: { color: colors.textOnDark, fontWeight: '600', fontSize: 12 },
  sheetBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(26, 25, 24, 0.5)' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  sheetHandle: {
    width: 44, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: spacing.sm,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sheetAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceSoft },
  sheetName: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '600', color: colors.text },
  sheetBio: { fontSize: 14, color: colors.text, lineHeight: 21 },
  sheetSection: { gap: 6 },
  sheetLabel: { fontSize: 12, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: '600' },
  sheetValue: { fontSize: 14, color: colors.text, fontWeight: '500' },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  langPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radii.pill, backgroundColor: colors.surfaceSoft, borderWidth: 1, borderColor: colors.border },
  langText: { fontSize: 12, color: colors.text, fontWeight: '500' },
  sheetActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  actionBtn: { flex: 1, height: 48, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  actionBtnOutline: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: 'transparent' },
  actionBtnFilled: { backgroundColor: colors.primary },
  actionText: { fontWeight: '600', fontSize: 14 },
});
