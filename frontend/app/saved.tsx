import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';
import { useSaved } from '@/src/store/saved';

export default function SavedScreen() {
  const router = useRouter();
  const { ids, toggle } = useSaved();
  const [all, setAll] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await api.destinations();
      setAll(data);
    } catch (e) { console.log(e); } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const saved = all.filter(d => ids.includes(d.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} testID="saved-back-btn">
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Saved Destinations</Text>
        <View style={{ width: 40 }} />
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
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {saved.map(d => (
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
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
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
