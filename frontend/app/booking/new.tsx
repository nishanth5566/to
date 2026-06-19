import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api, Destination } from '@/src/api';
import { CalendarPicker } from '@/src/components/CalendarPicker';

function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function NewBooking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [dest, setDest] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [travelers, setTravelers] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // initialize default dates 30 days out, 4-day stay
  const defStart = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return d; })();
  const defEnd = (() => { const d = new Date(defStart); d.setDate(d.getDate() + 4); return d; })();
  const [startDateObj, setStartDateObj] = useState<Date>(defStart);
  const [endDateObj, setEndDateObj] = useState<Date>(defEnd);
  const startDate = formatDate(startDateObj);
  const endDate = formatDate(endDateObj);

  useEffect(() => {
    if (!id) return;
    api.destination(id).then(setDest).catch(e => console.log(e)).finally(() => setLoading(false));
  }, [id]);

  if (loading || !dest) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  const total = dest.price * travelers;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await api.createBooking({
        destination_id: dest.id,
        start_date: startDate,
        end_date: endDate,
        travelers,
      });
      setSuccess(true);
    } catch (e) {
      console.log('booking error', e);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <SafeAreaView style={styles.successWrap} edges={['top', 'bottom']}>
        <View style={styles.successCircle}>
          <Ionicons name="checkmark" size={42} color={colors.surface} />
        </View>
        <Text style={styles.successTitle}>Booking Sent!</Text>
        <Text style={styles.successDesc}>
          We&apos;ve forwarded your request to a verified local agent. You&apos;ll hear back within 24 hours.
        </Text>
        <View style={styles.successCard}>
          <Text style={styles.successCardTitle}>{dest.title}</Text>
          <Text style={styles.successCardLine}>{startDate} – {endDate}</Text>
          <Text style={styles.successCardLine}>{travelers} traveler{travelers > 1 ? 's' : ''}</Text>
          <Text style={styles.successCardPrice}>₹{total.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity
          style={styles.successBtn}
          onPress={() => router.replace('/(tabs)/bookings')}
          testID="booking-view-bookings-btn"
        >
          <Text style={styles.successBtnText}>View my bookings</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()} testID="booking-back-btn">
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book your journey</Text>
          <View style={{ width: 40 }} />
        </View>
        {/* Stepper */}
        <View style={styles.stepper}>
          {[1, 2, 3].map(s => (
            <View key={s} style={styles.stepWrap}>
              <View style={[styles.stepCircle, step >= s && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, step >= s && styles.stepNumActive]}>{s}</Text>
              </View>
              <Text style={styles.stepLabel}>{s === 1 ? 'Dates' : s === 2 ? 'Travelers' : 'Confirm'}</Text>
              {s < 3 && <View style={[styles.stepLine, step > s && styles.stepLineActive]} />}
            </View>
          ))}
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* Destination summary */}
        <View style={styles.destSummary}>
          <Image source={{ uri: dest.image }} style={styles.destImage} />
          <View style={{ flex: 1 }}>
            <Text style={styles.destTitle}>{dest.title}</Text>
            <Text style={styles.destLocation}>{dest.location}</Text>
            <View style={styles.metaPill}>
              <Ionicons name="time-outline" size={11} color={colors.textMuted} />
              <Text style={styles.metaPillText}>{dest.duration}</Text>
            </View>
          </View>
        </View>

        {step === 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>When are you traveling?</Text>
            <TouchableOpacity
              style={styles.dateCard}
              onPress={() => setCalendarOpen(true)}
              activeOpacity={0.85}
              testID="booking-open-calendar"
            >
              <View style={styles.dateBlock}>
                <Text style={styles.dateLabel}>Start</Text>
                <Text style={styles.dateValue}>{startDate}</Text>
              </View>
              <View style={styles.dateArrow}>
                <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
              </View>
              <View style={styles.dateBlock}>
                <Text style={styles.dateLabel}>End</Text>
                <Text style={styles.dateValue}>{endDate}</Text>
              </View>
              <View style={styles.calendarIcon}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              </View>
            </TouchableOpacity>
            <Text style={styles.hint}>Tap to pick exact travel dates from the calendar.</Text>
            <CalendarPicker
              visible={calendarOpen}
              initialStart={startDateObj}
              initialEnd={endDateObj}
              onCancel={() => setCalendarOpen(false)}
              onConfirm={(s, e) => { setStartDateObj(s); setEndDateObj(e); setCalendarOpen(false); }}
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How many travelers?</Text>
            <View style={styles.travelerRow}>
              <TouchableOpacity
                style={styles.travelerBtn}
                onPress={() => setTravelers(Math.max(1, travelers - 1))}
                testID="booking-travelers-minus"
              >
                <Ionicons name="remove" size={20} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.travelerCount} testID="booking-travelers-count">{travelers}</Text>
              <TouchableOpacity
                style={styles.travelerBtn}
                onPress={() => setTravelers(travelers + 1)}
                testID="booking-travelers-plus"
              >
                <Ionicons name="add" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>Includes adults and children. Houseboats and homestays comfortably host up to 6.</Text>
          </View>
        )}

        {step === 3 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Review your trip</Text>
            <View style={styles.reviewCard}>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Dates</Text>
                <Text style={styles.reviewValue}>{startDate} – {endDate}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Travelers</Text>
                <Text style={styles.reviewValue}>{travelers} guest{travelers > 1 ? 's' : ''}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Duration</Text>
                <Text style={styles.reviewValue}>{dest.duration}</Text>
              </View>
              <View style={[styles.reviewRow, styles.reviewRowDivider]}>
                <Text style={styles.reviewLabel}>Per person</Text>
                <Text style={styles.reviewValue}>₹{dest.price.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={[styles.reviewLabel, { color: colors.text, fontWeight: '700' }]}>Total</Text>
                <Text style={styles.totalValue}>₹{total.toLocaleString('en-IN')}</Text>
              </View>
            </View>
            <View style={styles.trustBanner}>
              <Ionicons name="shield-checkmark" size={18} color={colors.secondary} />
              <Text style={styles.trustText}>No payment now. Your verified agent will confirm and share itinerary.</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Sticky footer */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        {step > 1 && (
          <TouchableOpacity
            style={styles.backStepBtn}
            onPress={() => setStep((step - 1) as 1 | 2 | 3)}
            testID="booking-prev-btn"
          >
            <Text style={styles.backStepText}>Back</Text>
          </TouchableOpacity>
        )}
        {step < 3 ? (
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => setStep((step + 1) as 1 | 2 | 3)}
            testID="booking-next-btn"
          >
            <Text style={styles.nextBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.textOnDark} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={handleConfirm}
            disabled={submitting}
            testID="booking-confirm-btn"
          >
            {submitting ? (
              <ActivityIndicator color={colors.textOnDark} />
            ) : (
              <>
                <Text style={styles.nextBtnText}>Confirm Booking</Text>
                <Ionicons name="checkmark" size={18} color={colors.textOnDark} />
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.text, fontWeight: '600' },
  stepper: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingBottom: spacing.md, paddingTop: 4 },
  stepWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  stepCircleActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepNum: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  stepNumActive: { color: colors.textOnDark },
  stepLabel: { fontSize: 11, color: colors.text, marginLeft: 6, fontWeight: '600' },
  stepLine: { flex: 1, height: 1, backgroundColor: colors.border, marginHorizontal: 8 },
  stepLineActive: { backgroundColor: colors.primary },
  destSummary: { flexDirection: 'row', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radii.card, gap: spacing.md, ...shadows.soft },
  destImage: { width: 80, height: 80, borderRadius: radii.md, backgroundColor: colors.surfaceSoft },
  destTitle: { fontFamily: fonts.serif, fontSize: 16, fontWeight: '600', color: colors.text },
  destLocation: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  metaPillText: { fontSize: 11, color: colors.textMuted, fontWeight: '500' },
  section: { marginTop: spacing.lg, gap: spacing.md },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  dateCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md, borderRadius: radii.card, ...shadows.soft },
  dateBlock: { flex: 1, gap: 4 },
  dateLabel: { fontSize: 11, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  dateValue: { fontFamily: fonts.serif, fontSize: 16, color: colors.text, fontWeight: '600' },
  dateArrow: { paddingHorizontal: spacing.sm },
  hint: { fontSize: 12, color: colors.textMuted, lineHeight: 18, fontStyle: 'italic' },
  travelerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl, backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radii.card, ...shadows.soft },
  travelerBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  travelerCount: { fontFamily: fonts.serif, fontSize: 36, fontWeight: '700', color: colors.text, minWidth: 60, textAlign: 'center' },
  reviewCard: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radii.card, gap: 12, ...shadows.soft },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewRowDivider: { borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 12, marginTop: 4 },
  reviewLabel: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  reviewValue: { fontSize: 14, color: colors.text, fontWeight: '600' },
  totalValue: { fontSize: 20, fontFamily: fonts.serif, fontWeight: '700', color: colors.primary },
  trustBanner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.status.confirmedBg, padding: spacing.md, borderRadius: radii.md },
  trustText: { flex: 1, fontSize: 12, color: colors.secondary, fontWeight: '500', lineHeight: 17 },
  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: colors.surface,
    flexDirection: 'row', gap: spacing.sm,
    paddingHorizontal: spacing.lg, paddingTop: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.borderSoft,
    ...shadows.header,
  },
  backStepBtn: { paddingHorizontal: spacing.lg, height: 50, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  backStepText: { color: colors.text, fontWeight: '600', fontSize: 14 },
  nextBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: radii.pill, backgroundColor: colors.primary },
  nextBtnText: { color: colors.textOnDark, fontWeight: '700', fontSize: 15 },
  // success
  successWrap: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  successCircle: { width: 92, height: 92, borderRadius: 46, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  successTitle: { fontFamily: fonts.serif, fontSize: 28, fontWeight: '700', color: colors.text },
  successDesc: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 21, paddingHorizontal: spacing.lg },
  successCard: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radii.card, width: '100%', gap: 4, marginTop: spacing.md, ...shadows.card },
  successCardTitle: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  successCardLine: { fontSize: 13, color: colors.textMuted },
  successCardPrice: { fontSize: 20, fontWeight: '700', color: colors.primary, marginTop: 8, fontFamily: fonts.sans },
  successBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, paddingVertical: 14, borderRadius: radii.pill, marginTop: spacing.md },
  successBtnText: { color: colors.textOnDark, fontWeight: '700', fontSize: 14 },
});
