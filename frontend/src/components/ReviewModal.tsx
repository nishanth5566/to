import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';
import { api } from '@/src/api';

type Props = {
  visible: boolean;
  bookingId: string;
  destinationId: string;
  destinationTitle: string;
  onClose: () => void;
  onSubmitted: () => void;
};

export function ReviewModal({ visible, bookingId, destinationId, destinationTitle, onClose, onSubmitted }: Props) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) { setRating(5); setText(''); setError(null); }
  }, [visible]);

  const submit = async () => {
    if (text.trim().length < 4) { setError('Please share a few words about your trip.'); return; }
    setSubmitting(true); setError(null);
    try {
      await api.createReview({ destination_id: destinationId, booking_id: bookingId, rating, text: text.trim() });
      onSubmitted();
    } catch (e: any) {
      setError(e?.message?.includes('already exists') ? 'You\'ve already reviewed this trip.' : 'Could not submit review. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={styles.sheet} testID="review-modal">
        <View style={styles.handle} />
        <Text style={styles.title}>How was {destinationTitle}?</Text>
        <Text style={styles.subtitle}>Your honest review helps fellow travelers.</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map(s => (
            <TouchableOpacity key={s} onPress={() => setRating(s)} testID={`review-star-${s}`}>
              <Ionicons name={s <= rating ? 'star' : 'star-outline'} size={36} color={colors.accent} />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Share what you loved (or didn't)..."
          placeholderTextColor={colors.textMuted}
          multiline
          value={text}
          onChangeText={setText}
          maxLength={400}
          testID="review-text-input"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose} testID="review-cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={submitting} testID="review-submit">
            {submitting ? <ActivityIndicator color={colors.textOnDark} /> : <Text style={styles.submitText}>Post Review</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(26,25,24,0.5)' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md,
  },
  handle: { width: 44, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: -8 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginVertical: spacing.sm },
  input: {
    minHeight: 110,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14, color: colors.text,
    textAlignVertical: 'top',
  },
  error: { fontSize: 12, color: colors.primary, marginTop: -4 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  cancelBtn: { paddingHorizontal: spacing.lg, height: 48, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: colors.text, fontWeight: '600' },
  submitBtn: { flex: 1, height: 48, borderRadius: radii.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.soft },
  submitText: { color: colors.textOnDark, fontWeight: '700', fontSize: 15 },
});
