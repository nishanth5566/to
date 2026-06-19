import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';

type Props = {
  visible: boolean;
  initialStart?: Date;
  initialEnd?: Date;
  minDate?: Date;
  onCancel: () => void;
  onConfirm: (start: Date, end: Date) => void;
};

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function startOfDay(d: Date) {
  const nd = new Date(d);
  nd.setHours(0, 0, 0, 0);
  return nd;
}

function fmt(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function buildMonthDays(year: number, month: number): Array<Date | null> {
  const first = new Date(year, month, 1);
  const firstWeekday = first.getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= lastDay; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function CalendarPicker({ visible, initialStart, initialEnd, minDate, onCancel, onConfirm }: Props) {
  const today = startOfDay(new Date());
  const floor = minDate ? startOfDay(minDate) : today;
  const [viewYear, setViewYear] = useState((initialStart ?? floor).getFullYear());
  const [viewMonth, setViewMonth] = useState((initialStart ?? floor).getMonth());
  const [start, setStart] = useState<Date | null>(initialStart ?? null);
  const [end, setEnd] = useState<Date | null>(initialEnd ?? null);

  const days = useMemo(() => buildMonthDays(viewYear, viewMonth), [viewYear, viewMonth]);

  function nextMonth() {
    const d = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(d.getFullYear()); setViewMonth(d.getMonth());
  }
  function prevMonth() {
    const d = new Date(viewYear, viewMonth - 1, 1);
    if (d < new Date(floor.getFullYear(), floor.getMonth(), 1)) return;
    setViewYear(d.getFullYear()); setViewMonth(d.getMonth());
  }

  function handleSelect(d: Date) {
    if (!start || (start && end)) {
      setStart(d); setEnd(null);
    } else if (d <= start) {
      setStart(d);
    } else {
      setEnd(d);
    }
  }

  function isInRange(d: Date) {
    if (!start || !end) return false;
    return d > start && d < end;
  }

  function isStart(d: Date) { return start && d.getTime() === start.getTime(); }
  function isEnd(d: Date) { return end && d.getTime() === end.getTime(); }
  function isDisabled(d: Date) { return d < floor; }

  const canConfirm = !!start && !!end;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onCancel} />
      <View style={styles.sheet} testID="calendar-picker">
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Pick your travel dates</Text>
          <Text style={styles.subtitle}>
            {start && end ? `${fmt(start)} → ${fmt(end)}` : start ? `${fmt(start)} → select end` : 'Tap a start, then end date'}
          </Text>
        </View>

        <View style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={styles.navBtn} testID="calendar-prev">
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{MONTH_NAMES[viewMonth]} {viewYear}</Text>
          <TouchableOpacity onPress={nextMonth} style={styles.navBtn} testID="calendar-next">
            <Ionicons name="chevron-forward" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((w, i) => (
            <Text key={`${w}-${i}`} style={styles.weekday}>{w}</Text>
          ))}
        </View>

        <ScrollView style={{ maxHeight: 280 }}>
          <View style={styles.grid}>
            {days.map((d, i) => {
              if (!d) return <View key={i} style={styles.dayCell} />;
              const disabled = isDisabled(d);
              const sel = isStart(d) || isEnd(d);
              const inRange = isInRange(d);
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.dayCell, inRange && styles.dayInRange]}
                  disabled={disabled}
                  onPress={() => handleSelect(d)}
                  testID={`calendar-day-${d.toISOString().slice(0,10)}`}
                >
                  <View style={[styles.dayInner, sel && styles.daySelected]}>
                    <Text style={[
                      styles.dayText,
                      disabled && styles.dayDisabled,
                      sel && styles.daySelectedText,
                    ]}>{d.getDate()}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} testID="calendar-cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.confirmBtn, !canConfirm && { opacity: 0.4 }]}
            disabled={!canConfirm}
            onPress={() => start && end && onConfirm(start, end)}
            testID="calendar-confirm"
          >
            <Text style={styles.confirmText}>Confirm dates</Text>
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
    paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, paddingTop: spacing.sm,
  },
  handle: { width: 44, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md },
  header: { marginBottom: spacing.md },
  title: { fontFamily: fonts.serif, fontSize: 18, fontWeight: '600', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSoft },
  monthLabel: { fontFamily: fonts.serif, fontSize: 16, fontWeight: '600', color: colors.text },
  weekRow: { flexDirection: 'row', paddingHorizontal: 2, marginBottom: 6 },
  weekday: { flex: 1, textAlign: 'center', fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100/7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dayInRange: { backgroundColor: colors.accentSoft },
  dayInner: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.primary, ...shadows.soft },
  dayText: { fontSize: 13, color: colors.text, fontWeight: '500' },
  dayDisabled: { color: colors.border },
  daySelectedText: { color: colors.textOnDark, fontWeight: '700' },
  footer: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  cancelBtn: { paddingHorizontal: spacing.lg, height: 48, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: colors.text, fontWeight: '600' },
  confirmBtn: { flex: 1, height: 48, borderRadius: radii.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  confirmText: { color: colors.textOnDark, fontWeight: '700' },
});
