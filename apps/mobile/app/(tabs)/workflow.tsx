import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { CheckCircle, Circle, Timer, Play, Pause, SkipForward, Sparkles } from 'lucide-react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const steps = [
  { id: 1, title: 'Mise en place', desc: 'Prep all ingredients before cooking', duration: 480, category: 'prep', status: 'completed', tip: 'Temper beef at room temp — cold meat won\'t sear evenly.' },
  { id: 2, title: 'Start risotto base', desc: 'Shallots, garlic, butter in pan', duration: 240, category: 'cook', status: 'completed', tip: 'Use a heavy-bottomed pan for even heat distribution.' },
  { id: 3, title: 'Sear beef tenderloin', desc: '3 min/side on high heat — don\'t move', duration: 360, category: 'cook', status: 'active', tip: 'That loud sizzle is the Maillard reaction. Perfect crust forming.' },
  { id: 4, title: 'Add arborio & deglaze', desc: 'Toast rice, then add white wine', duration: 300, category: 'cook', status: 'pending', tip: 'Toast the arborio first — nutty flavor base is key.' },
  { id: 5, title: 'Beef in oven + stock', desc: 'Oven at 180°C, ladle warm stock', duration: 480, category: 'cook', status: 'pending', tip: 'Use a thermometer: 54°C = perfect medium-rare.' },
  { id: 6, title: 'Finish & plate', desc: 'Fold truffle into risotto, rest beef', duration: 300, category: 'plate', status: 'pending', tip: 'Warm your plates in oven at 80°C for 5 min first.' },
];

const catColors: Record<string, string> = {
  prep: '#F59E0B',
  cook: '#EF4444',
  plate: '#7C3AED',
};

export default function WorkflowScreen() {
  const [timeLeft, setTimeLeft] = useState(360);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const completed = steps.filter((s) => s.status === 'completed').length;
  const active = steps.find((s) => s.status === 'active');

  const toggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRunning((r) => !r);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a0500', '#0A0A0B']} locations={[0, 0.4]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe}>
        {/* Top progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(completed / steps.length) * 100}%` as any }]} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Timer */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.timerCard}>
            <BlurView intensity={30} tint="dark" style={styles.timerBlur}>
              <View style={styles.timerBadge}>
                <View style={styles.timerDot} />
                <Text style={styles.timerBadgeText}>{active?.title ?? 'Complete!'}</Text>
              </View>
              <Text style={styles.timerDigits}>{fmt(timeLeft)}</Text>
              <View style={styles.timerActions}>
                <TouchableOpacity style={[styles.timerBtn, running && styles.timerBtnPause]} onPress={toggle} activeOpacity={0.85}>
                  {running ? <Pause size={16} color={running ? '#fff' : '#000'} /> : <Play size={16} color="#000" />}
                  <Text style={[styles.timerBtnText, running && { color: '#fff' }]}>
                    {running ? 'Pause' : 'Start'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.skipBtn} activeOpacity={0.8}>
                  <SkipForward size={16} color="rgba(255,255,255,0.5)" />
                  <Text style={styles.skipBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          {/* AI Tip */}
          {active && (
            <Animated.View entering={FadeInDown.delay(200)} style={styles.tipCard}>
              <Sparkles size={14} color="#A78BFA" />
              <Text style={styles.tipText}>
                <Text style={styles.tipLabel}>AI Tip: </Text>
                {active.tip}
              </Text>
            </Animated.View>
          )}

          {/* Steps */}
          <Text style={styles.stepsTitle}>Cooking Steps</Text>
          {steps.map((step, i) => {
            const isDone = step.status === 'completed';
            const isActive = step.status === 'active';
            const catColor = catColors[step.category] ?? '#6B7280';

            return (
              <Animated.View key={step.id} entering={FadeInDown.delay(250 + i * 60)}>
                <View style={[styles.stepCard, isActive && styles.stepCardActive, isDone && styles.stepCardDone]}>
                  {/* Status icon */}
                  <View style={styles.stepIcon}>
                    {isDone ? (
                      <CheckCircle size={20} color="#10B981" />
                    ) : isActive ? (
                      <Timer size={20} color="#D4AF37" />
                    ) : (
                      <Circle size={20} color="rgba(255,255,255,0.15)" />
                    )}
                  </View>

                  <View style={styles.stepContent}>
                    <View style={styles.stepHeader}>
                      <View style={[styles.catBadge, { borderColor: `${catColor}40`, backgroundColor: `${catColor}15` }]}>
                        <Text style={[styles.catText, { color: catColor }]}>{step.category}</Text>
                      </View>
                      <Text style={styles.stepDuration}>{Math.floor(step.duration / 60)}m</Text>
                    </View>
                    <Text style={[styles.stepTitle, isDone && styles.stepTitleDone]}>{step.title}</Text>
                    <Text style={styles.stepDesc}>{step.desc}</Text>
                  </View>
                </View>
              </Animated.View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0B' },
  safe: { flex: 1 },
  progressBar: { height: 2, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 20 },
  progressFill: { height: '100%', backgroundColor: '#D4AF37', borderRadius: 1 },
  scroll: { padding: 20, paddingBottom: 120 },
  timerCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)' },
  timerBlur: { padding: 24, alignItems: 'center' },
  timerBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  timerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D4AF37' },
  timerBadgeText: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  timerDigits: { color: '#D4AF37', fontSize: 56, fontWeight: '800', fontVariant: ['tabular-nums'], marginBottom: 20 },
  timerActions: { flexDirection: 'row', gap: 12 },
  timerBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#D4AF37', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 100 },
  timerBtnPause: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  timerBtnText: { color: '#000', fontWeight: '700', fontSize: 14 },
  skipBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 100 },
  skipBtnText: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },
  tipCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(124,58,237,0.08)', borderWidth: 1, borderColor: 'rgba(124,58,237,0.2)', borderRadius: 16, padding: 14, marginBottom: 24 },
  tipText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, flex: 1, lineHeight: 20 },
  tipLabel: { color: '#A78BFA', fontWeight: '600' },
  stepsTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 12 },
  stepCard: { flexDirection: 'row', gap: 14, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', borderRadius: 18, padding: 16, marginBottom: 10 },
  stepCardActive: { backgroundColor: 'rgba(212,175,55,0.05)', borderColor: 'rgba(212,175,55,0.25)' },
  stepCardDone: { opacity: 0.45 },
  stepIcon: { marginTop: 2 },
  stepContent: { flex: 1 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  catBadge: { borderWidth: 1, borderRadius: 100, paddingHorizontal: 8, paddingVertical: 2 },
  catText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  stepDuration: { color: 'rgba(255,255,255,0.25)', fontSize: 11, marginLeft: 'auto' },
  stepTitle: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 4 },
  stepTitleDone: { color: 'rgba(255,255,255,0.3)', textDecorationLine: 'line-through' },
  stepDesc: { color: 'rgba(255,255,255,0.4)', fontSize: 12, lineHeight: 18 },
});
