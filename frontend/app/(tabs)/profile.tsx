import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { colors, fonts, radii, shadows, spacing } from '@/src/theme';

const MENU = [
  { icon: 'heart-outline', label: 'Saved Destinations', testID: 'profile-saved', route: '/saved' as const },
  { icon: 'star-outline', label: 'My Reviews', testID: 'profile-reviews', route: null },
  { icon: 'card-outline', label: 'Payment Methods', testID: 'profile-payments', route: null },
  { icon: 'location-outline', label: 'Addresses', testID: 'profile-addresses', route: null },
  { icon: 'notifications-outline', label: 'Notifications', testID: 'profile-notifications', route: null },
  { icon: 'help-circle-outline', label: 'Help & Support', testID: 'profile-help', route: null },
  { icon: 'document-text-outline', label: 'Terms & Privacy', testID: 'profile-terms', route: null },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile header card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {/* Decorative motif */}
          <View style={[styles.motif, { top: -20, right: -20 }]} />
          <View style={[styles.motif, { bottom: -30, left: -10, opacity: 0.15 }]} />

          <View style={styles.profileTop}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80' }}
              style={styles.profileAvatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName} testID="profile-name">Aarav Sharma</Text>
              <Text style={styles.profileEmail}>aarav.sharma@email.in</Text>
              <View style={styles.memberBadge}>
                <Ionicons name="ribbon" size={11} color={colors.accent} />
                <Text style={styles.memberText}>Verified Traveler</Text>
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>12</Text>
              <Text style={styles.statLabel}>Trips</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>8</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>4</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuWrap}>
          {MENU.map((item, idx) => (
            <View key={item.label}>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.6}
                testID={item.testID}
                onPress={() => item.route ? router.push(item.route) : undefined}
              >
                <View style={styles.menuIconWrap}>
                  <Ionicons name={item.icon as any} size={18} color={colors.secondary} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>
              {idx < MENU.length - 1 && <View style={styles.dashedDivider} />}
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} testID="profile-logout">
          <Ionicons name="log-out-outline" size={18} color={colors.primary} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>CreadX · v1.0.0 · Made with 🪔 in India</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  profileCard: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    overflow: 'hidden',
    ...shadows.card,
  },
  motif: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: colors.accent, opacity: 0.10 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  profileAvatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: colors.accent, backgroundColor: colors.surface },
  profileName: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '700', color: colors.textOnDark },
  profileEmail: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'flex-start',
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: radii.pill, marginTop: 7,
  },
  memberText: { fontSize: 11, color: colors.textOnDark, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: radii.card,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontFamily: fonts.serif, fontSize: 22, fontWeight: '700', color: colors.textOnDark },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  statDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.25)' },
  menuWrap: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    paddingVertical: spacing.xs,
    ...shadows.soft,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: 14 },
  menuIconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.status.confirmedBg, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '500' },
  dashedDivider: { marginHorizontal: spacing.md, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.borderSoft },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginTop: spacing.lg, paddingVertical: 14,
    borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.primary, backgroundColor: 'transparent',
  },
  logoutText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  versionText: { textAlign: 'center', color: colors.textMuted, fontSize: 11, marginTop: spacing.lg },
});
