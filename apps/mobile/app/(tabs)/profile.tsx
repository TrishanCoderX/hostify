import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Star, Crown, ChefHat, Calendar, ArrowRight, Settings, LogOut } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const badges = [
  { emoji: '🌟', name: 'First Host', earned: true },
  { emoji: '👨‍🍳', name: 'Home Chef', earned: true },
  { emoji: '🏆', name: 'Michelin Star', earned: false },
  { emoji: '🎭', name: 'Host Legend', earned: false },
];

const stats = [
  { label: 'Events Hosted', value: '12', icon: Calendar },
  { label: 'Avg Score', value: '94.5', icon: Star },
  { label: 'Dishes Plated', value: '48', icon: ChefHat },
];

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient colors={['#16003a', '#0A0A0B']} locations={[0, 0.5]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Profile header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.profileCard}>
            <BlurView intensity={30} tint="dark" style={styles.profileBlur}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>AM</Text>
              </View>
              <Text style={styles.name}>Arjun Mehta</Text>
              <Text style={styles.email}>arjun@example.com</Text>

              {/* Subscription badge */}
              <View style={styles.tierBadge}>
                <Crown size={12} color="#D4AF37" />
                <Text style={styles.tierText}>Premium Host</Text>
              </View>

              {/* Hosting score */}
              <View style={styles.scoreRow}>
                <Star size={14} color="#D4AF37" fill="#D4AF37" />
                <Text style={styles.scoreValue}>97</Text>
                <Text style={styles.scoreLabel}>Hosting Score</Text>
              </View>
            </BlurView>
          </Animated.View>

          {/* Stats */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.statsRow}>
            {stats.map((stat, i) => (
              <BlurView key={stat.label} intensity={20} tint="dark" style={styles.statCard}>
                <stat.icon size={18} color="#D4AF37" />
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </BlurView>
            ))}
          </Animated.View>

          {/* Badges */}
          <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
            <Text style={styles.sectionTitle}>Badges</Text>
            <View style={styles.badges}>
              {badges.map((badge, i) => (
                <View key={badge.name} style={[styles.badge, !badge.earned && styles.badgeLocked]}>
                  <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  <Text style={[styles.badgeName, !badge.earned && styles.badgeNameLocked]}>
                    {badge.name}
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Menu */}
          <Animated.View entering={FadeInDown.delay(400)} style={styles.menu}>
            {[
              { label: 'Subscription & Billing', icon: Crown },
              { label: 'Preferences', icon: Settings },
              { label: 'Notification Settings', icon: Settings },
            ].map((item, i) => (
              <TouchableOpacity key={item.label} style={styles.menuItem} activeOpacity={0.8}>
                <item.icon size={16} color="rgba(255,255,255,0.4)" />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <ArrowRight size={14} color="rgba(255,255,255,0.2)" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} activeOpacity={0.8}>
              <LogOut size={16} color="#EF4444" />
              <Text style={[styles.menuLabel, { color: '#EF4444' }]}>Sign Out</Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.version}>HOSTIFY v1.0.0 · Made with ❤️</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0B' },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 120 },
  profileCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.15)' },
  profileBlur: { padding: 28, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarText: { color: '#000', fontWeight: '800', fontSize: 24 },
  name: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  email: { color: 'rgba(255,255,255,0.35)', fontSize: 13, marginBottom: 16 },
  tierBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(212,175,55,0.1)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.25)', borderRadius: 100, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 16 },
  tierText: { color: '#D4AF37', fontSize: 12, fontWeight: '600' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreValue: { color: '#D4AF37', fontSize: 22, fontWeight: '800' },
  scoreLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, alignItems: 'center', padding: 16, borderRadius: 18, overflow: 'hidden', gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '700' },
  statLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 10, textAlign: 'center' },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 14 },
  badges: { flexDirection: 'row', gap: 10 },
  badge: { flex: 1, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 16, padding: 14, alignItems: 'center', gap: 6 },
  badgeLocked: { opacity: 0.3 },
  badgeEmoji: { fontSize: 28 },
  badgeName: { color: '#fff', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  badgeNameLocked: { color: 'rgba(255,255,255,0.4)' },
  menu: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', borderRadius: 20, overflow: 'hidden', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  logoutItem: { borderBottomWidth: 0 },
  menuLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  version: { textAlign: 'center', color: 'rgba(255,255,255,0.15)', fontSize: 12 },
});
