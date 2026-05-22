import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Camera, Upload, Star, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeIn, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

type Phase = 'idle' | 'analyzing' | 'result';

const MOCK_ANALYSIS = {
  overallScore: 87,
  dimensions: [
    { label: 'Composition', score: 91, icon: '🎨' },
    { label: 'Color Balance', score: 85, icon: '🌈' },
    { label: 'Portion Size', score: 78, icon: '⚖️' },
    { label: 'Garnish', score: 93, icon: '🌿' },
    { label: 'Sauce Work', score: 82, icon: '✨' },
  ],
  improvements: [
    { priority: 'high', text: 'Move protein to the 7 o\'clock position for better visual balance' },
    { priority: 'medium', text: 'Add a micro herb garnish — chives or chervil would elevate this' },
    { priority: 'low', text: 'Consider a sauce swipe rather than pool for modern presentation' },
  ],
  dishName: 'Pan-Seared Salmon with Beurre Blanc',
};

const PRIORITY_COLORS: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

function ScoreBar({ score, color = '#D4AF37' }: { score: number; color?: string }) {
  return (
    <View style={styles.scoreBarTrack}>
      <View style={[styles.scoreBarFill, { width: `${score}%` as `${number}%`, backgroundColor: color }]} />
    </View>
  );
}

export default function PlatingScreen() {
  const [phase, setPhase] = useState<Phase>('idle');

  const handleCamera = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPhase('analyzing');
      setTimeout(() => {
        setPhase('result');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }, 3000);
    }
  };

  const handleUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPhase('analyzing');
      setTimeout(() => {
        setPhase('result');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }, 3000);
    }
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhase('idle');
  };

  return (
    <LinearGradient colors={['#0A0A0B', '#0F0A1E', '#0A0A0B']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
            <Text style={styles.title}>Plating AI</Text>
            <Text style={styles.subtitle}>Get scored like a Michelin judge</Text>
          </Animated.View>

          {/* Idle: Upload options */}
          {phase === 'idle' && (
            <Animated.View entering={FadeInDown.delay(200)} style={styles.uploadSection}>
              <BlurView intensity={15} tint="dark" style={styles.uploadCard}>
                <View style={styles.uploadIconRing}>
                  <Text style={styles.uploadIcon}>📸</Text>
                </View>
                <Text style={styles.uploadTitle}>Photograph your dish</Text>
                <Text style={styles.uploadHint}>AI will score presentation, composition, garnish and more</Text>

                <TouchableOpacity onPress={handleCamera} style={styles.primaryBtn} activeOpacity={0.85}>
                  <LinearGradient colors={['#D4AF37', '#A0862B']} style={styles.primaryBtnGrad}>
                    <Camera color="#000" size={18} />
                    <Text style={styles.primaryBtnText}>Take Photo</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleUpload} style={styles.secondaryBtn} activeOpacity={0.8}>
                  <Upload color="#D4AF37" size={16} />
                  <Text style={styles.secondaryBtnText}>Upload from Gallery</Text>
                </TouchableOpacity>
              </BlurView>

              {/* Tips */}
              <Animated.View entering={FadeInDown.delay(350)} style={styles.tipsCard}>
                <BlurView intensity={10} tint="dark" style={styles.tipsBlur}>
                  <Text style={styles.tipsTitle}>Pro Tips for best results</Text>
                  {['Shoot from directly above (90°) or at 45°', 'Ensure good natural or warm lighting', 'Keep the plate centred in frame', 'Photograph before garnish wilts'].map((tip, i) => (
                    <View key={i} style={styles.tipRow}>
                      <CheckCircle color="#D4AF37" size={14} />
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </BlurView>
              </Animated.View>
            </Animated.View>
          )}

          {/* Analyzing */}
          {phase === 'analyzing' && (
            <Animated.View entering={FadeIn} style={styles.analyzingSection}>
              <BlurView intensity={15} tint="dark" style={styles.analyzingCard}>
                <View style={styles.analyzingRing}>
                  <View style={styles.analyzingInner}>
                    <Text style={styles.analyzingEmoji}>🍽️</Text>
                  </View>
                </View>
                <Text style={styles.analyzingTitle}>Analysing your dish</Text>
                <Text style={styles.analyzingSubtitle}>Evaluating composition, colour, garnish, portion...</Text>
                <View style={styles.analysingDots}>
                  {[0, 1, 2].map((i) => (
                    <Animated.View
                      key={i}
                      entering={FadeIn.delay(i * 200).duration(400)}
                      style={[styles.dot, { backgroundColor: '#D4AF37' }]}
                    />
                  ))}
                </View>
              </BlurView>
            </Animated.View>
          )}

          {/* Result */}
          {phase === 'result' && (
            <Animated.View entering={FadeInDown.delay(100)} style={styles.resultSection}>

              {/* Overall Score */}
              <BlurView intensity={15} tint="dark" style={styles.scoreCard}>
                <View style={styles.scoreHeader}>
                  <View>
                    <Text style={styles.dishName}>{MOCK_ANALYSIS.dishName}</Text>
                    <Text style={styles.scoreLabel}>Overall Score</Text>
                  </View>
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreValue}>{MOCK_ANALYSIS.overallScore}</Text>
                    <Text style={styles.scoreMax}>/100</Text>
                  </View>
                </View>
                <View style={styles.overallBar}>
                  <View style={[styles.overallFill, { width: `${MOCK_ANALYSIS.overallScore}%` as `${number}%` }]} />
                </View>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      color={n <= Math.round(MOCK_ANALYSIS.overallScore / 20) ? '#D4AF37' : '#333'}
                      fill={n <= Math.round(MOCK_ANALYSIS.overallScore / 20) ? '#D4AF37' : 'transparent'}
                    />
                  ))}
                  <Text style={styles.starLabel}>Michelin-level presentation</Text>
                </View>
              </BlurView>

              {/* Dimension Breakdown */}
              <Animated.View entering={FadeInDown.delay(200)}>
                <BlurView intensity={15} tint="dark" style={styles.dimensionsCard}>
                  <Text style={styles.sectionTitle}>Score Breakdown</Text>
                  {MOCK_ANALYSIS.dimensions.map((dim, i) => (
                    <View key={i} style={styles.dimensionRow}>
                      <Text style={styles.dimIcon}>{dim.icon}</Text>
                      <View style={styles.dimInfo}>
                        <View style={styles.dimLabelRow}>
                          <Text style={styles.dimLabel}>{dim.label}</Text>
                          <Text style={styles.dimScore}>{dim.score}</Text>
                        </View>
                        <ScoreBar score={dim.score} />
                      </View>
                    </View>
                  ))}
                </BlurView>
              </Animated.View>

              {/* Improvements */}
              <Animated.View entering={FadeInDown.delay(300)}>
                <BlurView intensity={15} tint="dark" style={styles.improvementsCard}>
                  <Text style={styles.sectionTitle}>Improvement Guide</Text>
                  {MOCK_ANALYSIS.improvements.map((item, i) => (
                    <View key={i} style={styles.improvementRow}>
                      <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[item.priority] }]} />
                      <View style={styles.improvementContent}>
                        <Text style={[styles.priorityLabel, { color: PRIORITY_COLORS[item.priority] }]}>
                          {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} priority
                        </Text>
                        <Text style={styles.improvementText}>{item.text}</Text>
                      </View>
                    </View>
                  ))}
                </BlurView>
              </Animated.View>

              {/* Retry */}
              <TouchableOpacity onPress={handleReset} style={styles.retryBtn} activeOpacity={0.8}>
                <TrendingUp color="#D4AF37" size={16} />
                <Text style={styles.retryText}>Analyse Another Dish</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { paddingTop: 12, paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.4)', marginTop: 4 },

  uploadSection: { gap: 16 },
  uploadCard: { borderRadius: 24, overflow: 'hidden', padding: 28, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  uploadIconRing: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(212,175,55,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  uploadIcon: { fontSize: 32 },
  uploadTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 8, textAlign: 'center' },
  uploadHint: { fontSize: 13, color: 'rgba(255,255,255,0.4)', textAlign: 'center', lineHeight: 18, marginBottom: 24 },
  primaryBtn: { width: '100%', borderRadius: 14, overflow: 'hidden', marginBottom: 10 },
  primaryBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: '#D4AF37' },

  tipsCard: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  tipsBlur: { padding: 20 },
  tipsTitle: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.5)', marginBottom: 12, letterSpacing: 0.5 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  tipText: { fontSize: 13, color: 'rgba(255,255,255,0.55)', flex: 1 },

  analyzingSection: { alignItems: 'center', paddingVertical: 40 },
  analyzingCard: { borderRadius: 28, overflow: 'hidden', padding: 40, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  analyzingRing: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#D4AF37', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  analyzingInner: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(212,175,55,0.12)', alignItems: 'center', justifyContent: 'center' },
  analyzingEmoji: { fontSize: 32 },
  analyzingTitle: { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 8 },
  analyzingSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: 20 },
  analysingDots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },

  resultSection: { gap: 14 },
  scoreCard: { borderRadius: 24, overflow: 'hidden', padding: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)' },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  dishName: { fontSize: 15, fontWeight: '700', color: '#fff', maxWidth: 200, marginBottom: 4 },
  scoreLabel: { fontSize: 12, color: 'rgba(255,255,255,0.35)' },
  scoreBadge: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  scoreValue: { fontSize: 36, fontWeight: '800', color: '#D4AF37' },
  scoreMax: { fontSize: 14, color: 'rgba(255,255,255,0.3)' },
  overallBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 3, marginBottom: 12, overflow: 'hidden' },
  overallFill: { height: '100%', borderRadius: 3, backgroundColor: '#D4AF37' },
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starLabel: { fontSize: 12, color: 'rgba(255,255,255,0.3)', marginLeft: 6 },

  dimensionsCard: { borderRadius: 24, overflow: 'hidden', padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.5)', letterSpacing: 1, marginBottom: 16, textTransform: 'uppercase' },
  dimensionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  dimIcon: { fontSize: 20, width: 28 },
  dimInfo: { flex: 1 },
  dimLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dimLabel: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  dimScore: { fontSize: 13, fontWeight: '700', color: '#D4AF37' },
  scoreBarTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 2 },

  improvementsCard: { borderRadius: 24, overflow: 'hidden', padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  improvementRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4, flexShrink: 0 },
  improvementContent: { flex: 1 },
  priorityLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5, marginBottom: 3, textTransform: 'uppercase' },
  improvementText: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 18 },

  retryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)', borderRadius: 14, paddingVertical: 14, marginTop: 4 },
  retryText: { fontSize: 14, fontWeight: '600', color: '#D4AF37' },
});
