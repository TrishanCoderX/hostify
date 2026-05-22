import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Sparkles, ChefHat, Camera, Zap, Star, ArrowRight, Flame } from 'lucide-react-native';
import Animated, {
  FadeInDown, FadeInUp, useSharedValue, useAnimatedStyle, withSpring,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const quickActions = [
  { id: 'plan', icon: ChefHat, label: 'Plan Dinner', color: '#D4AF37', route: '/(tabs)/command' },
  { id: 'scan', icon: Camera, label: 'Scan Fridge', color: '#10B981', route: '/(tabs)/scan' },
  { id: 'workflow', icon: Zap, label: 'Mission Control', color: '#7C3AED', route: '/(tabs)/workflow' },
];

const occasions = [
  { id: 'romantic', name: 'Date Night', emoji: '🕯️', gradient: ['#4a0010', '#1a0005'] as const, time: '45m' },
  { id: 'korean', name: 'Korean BBQ', emoji: '🔥', gradient: ['#4a1800', '#1a0800'] as const, time: '30m' },
  { id: 'italian', name: 'Italian Feast', emoji: '🍝', gradient: ['#2a1a00', '#0a0800'] as const, time: '60m' },
  { id: 'brunch', name: 'Luxury Brunch', emoji: '🥂', gradient: ['#1a2a00', '#080a00'] as const, time: '25m' },
];

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a0a2e', '#0A0A0B', '#0A0A0B']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>Good Evening</Text>
              <Text style={styles.userName}>Arjun 👋</Text>
            </View>
            <View style={styles.headerRight}>
              <BlurView intensity={40} tint="dark" style={styles.scoreBadge}>
                <Star size={12} color="#D4AF37" fill="#D4AF37" />
                <Text style={styles.scoreText}>97</Text>
              </BlurView>
            </View>
          </Animated.View>

          {/* Hero CTA */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.heroCard}>
            <LinearGradient
              colors={['#2a1500', '#1a0a00']}
              style={styles.heroGradient}
            >
              <View style={styles.heroBadge}>
                <Sparkles size={10} color="#D4AF37" />
                <Text style={styles.heroBadgeText}>AI HOSTING OS</Text>
              </View>
              <Text style={styles.heroTitle}>Ready to{'\n'}Host Tonight?</Text>
              <Text style={styles.heroSubtitle}>
                Restaurant-quality meals in 15 minutes. Let AI plan everything.
              </Text>
              <TouchableOpacity
                style={styles.heroButton}
                onPress={() => router.push('/(tabs)/command')}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#D4AF37', '#A0862B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.heroButtonGradient}
                >
                  <ChefHat size={16} color="#000" />
                  <Text style={styles.heroButtonText}>Start Planning</Text>
                  <ArrowRight size={14} color="#000" />
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>

          {/* Quick Actions */}
          <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActions}>
              {quickActions.map((action, i) => (
                <TouchableOpacity
                  key={action.id}
                  style={styles.quickAction}
                  onPress={() => router.push(action.route as any)}
                  activeOpacity={0.8}
                >
                  <BlurView intensity={30} tint="dark" style={styles.quickActionBlur}>
                    <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}20` }]}>
                      <action.icon size={20} color={action.color} />
                    </View>
                    <Text style={styles.quickActionLabel}>{action.label}</Text>
                  </BlurView>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          {/* Occasion cards */}
          <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tonight's Occasions</Text>
              <TouchableOpacity onPress={() => {}}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.occasionScroll}
            >
              {occasions.map((o, i) => (
                <Animated.View key={o.id} entering={FadeInDown.delay(450 + i * 80)}>
                  <TouchableOpacity style={styles.occasionCard} activeOpacity={0.85}>
                    <LinearGradient colors={o.gradient} style={styles.occasionGradient}>
                      <Text style={styles.occasionEmoji}>{o.emoji}</Text>
                      <Text style={styles.occasionName}>{o.name}</Text>
                      <View style={styles.occasionMeta}>
                        <Text style={styles.occasionTime}>{o.time}</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Recent activity */}
          <Animated.View entering={FadeInDown.delay(550)} style={[styles.section, styles.lastSection]}>
            <Text style={styles.sectionTitle}>Recent Events</Text>
            {[
              { name: 'Italian Dinner', score: 97, date: '2 days ago', guests: 4 },
              { name: 'Korean BBQ Night', score: 94, date: '1 week ago', guests: 6 },
            ].map((event, i) => (
              <BlurView key={i} intensity={20} tint="dark" style={styles.eventCard}>
                <View style={styles.eventLeft}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <Text style={styles.eventMeta}>{event.date} · {event.guests} guests</Text>
                </View>
                <View style={styles.eventScore}>
                  <Star size={12} color="#D4AF37" fill="#D4AF37" />
                  <Text style={styles.eventScoreText}>{event.score}</Text>
                </View>
              </BlurView>
            ))}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0B' },
  safeArea: { flex: 1 },
  scroll: { paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, marginBottom: 20 },
  headerLeft: {},
  headerRight: {},
  greeting: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
  userName: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 2 },
  scoreBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 100, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)' },
  scoreText: { color: '#D4AF37', fontSize: 13, fontWeight: '700' },
  heroCard: { marginHorizontal: 20, borderRadius: 24, overflow: 'hidden', marginBottom: 24 },
  heroGradient: { padding: 24 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(212,175,55,0.1)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)', borderRadius: 100, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 16 },
  heroBadgeText: { color: '#D4AF37', fontSize: 10, fontWeight: '600', letterSpacing: 1.5 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '800', lineHeight: 34, marginBottom: 10 },
  heroSubtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 20, marginBottom: 24 },
  heroButton: { borderRadius: 100, overflow: 'hidden', alignSelf: 'flex-start' },
  heroButtonGradient: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 14 },
  heroButtonText: { color: '#000', fontWeight: '700', fontSize: 14 },
  section: { marginHorizontal: 20, marginBottom: 28 },
  lastSection: { marginBottom: 0 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 14 },
  seeAll: { color: '#D4AF37', fontSize: 13 },
  quickActions: { flexDirection: 'row', gap: 10 },
  quickAction: { flex: 1, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  quickActionBlur: { padding: 16, alignItems: 'center', gap: 10 },
  quickActionIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickActionLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  occasionScroll: { paddingRight: 20 },
  occasionCard: { width: 130, marginRight: 12, borderRadius: 20, overflow: 'hidden' },
  occasionGradient: { padding: 18, alignItems: 'center', justifyContent: 'center', minHeight: 160 },
  occasionEmoji: { fontSize: 36, marginBottom: 10 },
  occasionName: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  occasionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  occasionTime: { color: '#D4AF37', fontSize: 12, fontWeight: '600' },
  eventCard: { borderRadius: 16, overflow: 'hidden', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  eventLeft: {},
  eventName: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 4 },
  eventMeta: { color: 'rgba(255,255,255,0.4)', fontSize: 12 },
  eventScore: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventScoreText: { color: '#D4AF37', fontSize: 14, fontWeight: '700' },
});
