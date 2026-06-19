import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Booking } from '@/src/api';
import { ReviewModal } from '@/src/components/ReviewModal';

function StatusPill({ status }: { status: Booking['status'] }) {
  const map = {
    Confirmed: { bg: colors.status.confirmedBg, fg: colors.status.confirmed },
    Pending: { bg: colors.status.pendingBg, fg: colors.status.pending },
    Completed: { bg: colors.status.completedBg, fg: colors.status.completed },
  };
  const c = map[status];
  return (
    <View style={[styles.statusPill, { backgroundColor: c.bg }]}>
      <Text style={[styles.statusText, { color: c.fg }]}>{status}</Text>
    </View>
  );
}

function BookingCard({ b, testID, onReview }: { b: Booking; testID: string; onReview?: (b: Booking) => void }) {
  return (
    <View style={styles.card} testID={testID}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{b.destination_title}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={13} color={colors.textMuted} />
            <Text style={styles.location}>{b.location}</Text>
          </View>
        </View>
        <StatusPill status={b.status} />
      </View>
      <View style={styles.divider} />
      <View style={styles.cardBottom}>
        <View style={styles.dateBlock}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={styles.dateText}>{b.start_date} – {b.end_date}</Text>
        </View>
        <Text style={styles.travelers}>{b.travelers} traveler{b.travelers > 1 ? 's' : ''}</Text>
        <Text style={styles.price}>₹{b.total_price.toLocaleString('en-IN')}</Text>
      </View>
      {b.status === 'Completed' && onReview && (
        <TouchableOpacity
          style={[styles.reviewBtn, b.reviewed && styles.reviewBtnDone]}
          onPress={() => !b.reviewed && onReview(b)}
          disabled={b.reviewed}
          testID={`booking-review-${b.id}`}
        >
          <Ionicons
            name={b.reviewed ? 'checkmark-circle' : 'star-outline'}
            size={15}
            color={b.reviewed ? colors.secondary : colors.primary}
          />
          <Text style={[styles.reviewBtnText, b.reviewed && { color: colors.secondary }]}>
            {b.reviewed ? 'Review posted' : 'Write a review'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function BookingsScreen() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api.bookings();
      setBookings(data);
    } catch (e) {
      console.log('bookings load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const upcoming = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Pending');
  const past = bookings.filter(b => b.status === 'Completed');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>My Bookings</Text>
          <Text style={styles.subtitle}>Your journeys, all in one place</Text>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : bookings.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="airplane-outline" size={32} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptyDesc}>Plan your first slow-travel escape — start with the explore tab.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/(tabs)')} testID="bookings-explore-btn">
              <Text style={styles.emptyBtnText}>Discover destinations</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {upcoming.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Upcoming</Text>
                {upcoming.map(b => <BookingCard key={b.id} b={b} testID={`booking-card-${b.id}`} onReview={setReviewTarget} />)}
              </View>
            )}
            {past.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Past Trips</Text>
                {past.map(b => <BookingCard key={b.id} b={b} testID={`booking-card-${b.id}`} onReview={setReviewTarget} />)}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {reviewTarget && (
        <ReviewModal
          visible={!!reviewTarget}
          bookingId={reviewTarget.id}
          destinationId={reviewTarget.destination_id}
          destinationTitle={reviewTarget.destination_title}
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => { setReviewTarget(null); load(); }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  title: { fontFamily: fonts.serif, fontSize: 26, color: colors.text, fontWeight: '600', marginBottom: 4 },
  subtitle: { fontSize: 13, color: colors.textMuted },
  section: { paddingHorizontal: spacing.lg, marginBottom: spacing.lg, gap: spacing.md },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.card,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  cardTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.text, fontWeight: '600', marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  location: { fontSize: 13, color: colors.textMuted },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill },
  statusText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.borderSoft, marginVertical: 2 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateBlock: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  travelers: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  price: { fontSize: 15, fontWeight: '700', color: colors.primary, fontFamily: fonts.sans },
  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 11, borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    marginTop: 4,
  },
  reviewBtnDone: { backgroundColor: colors.status.confirmedBg },
  reviewBtnText: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, gap: spacing.sm },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.status.confirmedBg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  emptyDesc: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 19 },
  emptyBtn: { marginTop: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radii.pill, backgroundColor: colors.primary },
  emptyBtnText: { color: colors.textOnDark, fontWeight: '600', fontSize: 13 },
});
