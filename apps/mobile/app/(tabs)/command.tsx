import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Brain, Sparkles, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type Phase = 'setup' | 'generating' | 'result';

const occasions = [
  { id: 'romantic', label: 'Date Night', emoji: '🕯️' },
  { id: 'friends', label: 'Friends', emoji: '🥂' },
  { id: 'family', label: 'Family', emoji: '🍽️' },
  { id: 'cocktails', label: 'Cocktails', emoji: '🍸' },
];

const cuisines = ['Italian', 'Japanese', 'French', 'Korean', 'Indian', 'Mediterranean'];

export default function CommandScreen() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [occasion, setOccasion] = useState('romantic');
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState(45);
  const [cuisine, setCuisine] = useState('Italian');

  const generate = () => {
    setPhase('generating');
    setTimeout(() => setPhase('result'), 3000);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a0a2e', '#0A0A0B']} locations={[0, 0.4]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
            <View style={styles.headerBadge}>
              <Brain size={12} color="#D4AF37" />
              <Text style={styles.headerBadgeText}>AI COMMAND CENTER</Text>
            </View>
            <Text style={styles.title}>Design Your{'\n'}Perfect Evening</Text>
          </Animated.View>

          {phase === 'setup' && (
            <>
              {/* Occasion */}
              <Animated.View entering={FadeInDown.delay(150)} style={styles.section}>
                <Text style={styles.sectionLabel}>OCCASION</Text>
                <View style={styles.occasionGrid}>
                  {occasions.map((o) => (
                    <TouchableOpacity
                      key={o.id}
                      style={[styles.occasionBtn, occasion === o.id && styles.occasionBtnActive]}
                      onPress={() => setOccasion(o.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.occasionEmoji}>{o.emoji}</Text>
                      <Text style={[styles.occasionLabel, occasion === o.id && styles.occasionLabelActive]}>
                        {o.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </Animated.View>

              {/* Guests + Time */}
              <Animated.View entering={FadeInDown.delay(200)} style={styles.row}>
                <View style={styles.halfSection}>
                  <Text style={styles.sectionLabel}>GUESTS</Text>
                  <View style={styles.counter}>
                    <TouchableOpacity style={styles.counterBtn} onPress={() => setGuests(Math.max(1, guests - 1))}>
                      <Text style={styles.counterBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.counterValue}>{guests}</Text>
                    <TouchableOpacity style={styles.counterBtn} onPress={() => setGuests(Math.min(20, guests + 1))}>
                      <Text style={styles.counterBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.halfSection}>
                  <Text style={styles.sectionLabel}>TIME</Text>
                  <View style={styles.timeGrid}>
                    {[15, 30, 45, 60].map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.timeBtn, time === t && styles.timeBtnActive]}
                        onPress={() => setTime(t)}
                      >
                        <Text style={[styles.timeBtnText, time === t && styles.timeBtnTextActive]}>{t}m</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </Animated.View>

              {/* Cuisine */}
              <Animated.View entering={FadeInDown.delay(250)} style={styles.section}>
                <Text style={styles.sectionLabel}>CUISINE</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cuisineScroll}>
                  {cuisines.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.cuisineChip, cuisine === c && styles.cuisineChipActive]}
                      onPress={() => setCuisine(c)}
                    >
                      <Text style={[styles.cuisineChipText, cuisine === c && styles.cuisineChipTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Animated.View>

              {/* Generate */}
              <Animated.View entering={FadeInDown.delay(300)}>
                <TouchableOpacity style={styles.generateBtn} onPress={generate} activeOpacity={0.85}>
                  <LinearGradient colors={['#D4AF37', '#A0862B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.generateBtnGradient}>
                    <Sparkles size={18} color="#000" />
                    <Text style={styles.generateBtnText}>Generate Hosting Plan</Text>
                    <ChevronRight size={18} color="#000" />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </>
          )}

          {phase === 'generating' && (
            <Animated.View entering={FadeInDown} style={styles.generating}>
              <View style={styles.generatingRing} />
              <Text style={styles.generatingText}>Crafting Your Perfect Evening</Text>
              <Text style={styles.generatingSubtext}>AI is designing your meal, timeline, and ambiance...</Text>
            </Animated.View>
          )}

          {phase === 'result' && (
            <Animated.View entering={FadeInDown.delay(100)} style={styles.result}>
              <BlurView intensity={30} tint="dark" style={styles.resultCard}>
                <View style={styles.resultHeader}>
                  <View style={styles.resultBadge}>
                    <View style={styles.resultDot} />
                    <Text style={styles.resultBadgeText}>AI Plan Ready · 97% Confidence</Text>
                  </View>
                </View>
                <Text style={styles.resultTitle}>Romantic Italian Evening for 2</Text>
                <Text style={styles.resultDesc}>
                  Truffle Risotto + Beef Tenderloin + Chocolate Fondant. Jazz ambiance. Barolo wine pairing. Full timeline in 45 min.
                </Text>

                {['🍝 Truffle Risotto (25 min)', '🥩 Beef Tenderloin (15 min)', '🍫 Chocolate Fondant (12 min)'].map((course) => (
                  <View key={course} style={styles.courseRow}>
                    <Text style={styles.courseText}>{course}</Text>
                  </View>
                ))}

                <TouchableOpacity style={styles.launchBtn} activeOpacity={0.85}>
                  <LinearGradient colors={['#D4AF37', '#A0862B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.launchBtnGradient}>
                    <Text style={styles.launchBtnText}>Launch Workflow</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.replaceBtn} onPress={() => setPhase('setup')}>
                  <Text style={styles.replaceBtnText}>Plan Different Event</Text>
                </TouchableOpacity>
              </BlurView>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0B' },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 120 },
  header: { marginBottom: 28 },
  headerBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(212,175,55,0.1)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)', borderRadius: 100, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start', marginBottom: 16 },
  headerBadgeText: { color: '#D4AF37', fontSize: 10, fontWeight: '600', letterSpacing: 1.5 },
  title: { color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 36 },
  section: { marginBottom: 24 },
  row: { flexDirection: 'row', gap: 14, marginBottom: 24 },
  halfSection: { flex: 1 },
  sectionLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 12 },
  occasionGrid: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  occasionBtn: { flex: 1, minWidth: '45%', backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 16, padding: 14, alignItems: 'center', gap: 6 },
  occasionBtnActive: { backgroundColor: 'rgba(212,175,55,0.08)', borderColor: 'rgba(212,175,55,0.35)' },
  occasionEmoji: { fontSize: 24 },
  occasionLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: '600' },
  occasionLabelActive: { color: '#fff' },
  counter: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' },
  counterBtn: { padding: 14, alignItems: 'center', justifyContent: 'center', flex: 1 },
  counterBtnText: { color: 'rgba(255,255,255,0.6)', fontSize: 20, fontWeight: '300' },
  counterValue: { color: '#fff', fontSize: 18, fontWeight: '700', flex: 1, textAlign: 'center' },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeBtn: { flex: 1, minWidth: '40%', backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: 10, alignItems: 'center' },
  timeBtnActive: { backgroundColor: 'rgba(212,175,55,0.1)', borderColor: 'rgba(212,175,55,0.35)' },
  timeBtnText: { color: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: '600' },
  timeBtnTextActive: { color: '#D4AF37' },
  cuisineScroll: { marginLeft: 0 },
  cuisineChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginRight: 8, backgroundColor: 'rgba(255,255,255,0.03)' },
  cuisineChipActive: { backgroundColor: 'rgba(212,175,55,0.1)', borderColor: 'rgba(212,175,55,0.3)' },
  cuisineChipText: { color: 'rgba(255,255,255,0.45)', fontSize: 13, fontWeight: '500' },
  cuisineChipTextActive: { color: '#D4AF37' },
  generateBtn: { borderRadius: 18, overflow: 'hidden' },
  generateBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18 },
  generateBtnText: { color: '#000', fontWeight: '800', fontSize: 16 },
  generating: { paddingVertical: 60, alignItems: 'center', gap: 16 },
  generatingRing: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: 'rgba(212,175,55,0.2)', borderTopColor: '#D4AF37' },
  generatingText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  generatingSubtext: { color: 'rgba(255,255,255,0.4)', fontSize: 13, textAlign: 'center' },
  result: {},
  resultCard: { borderRadius: 24, overflow: 'hidden', padding: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)' },
  resultHeader: { marginBottom: 16 },
  resultBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resultDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  resultBadgeText: { color: '#10B981', fontSize: 12, fontWeight: '600' },
  resultTitle: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 10 },
  resultDesc: { color: 'rgba(255,255,255,0.5)', fontSize: 13, lineHeight: 20, marginBottom: 20 },
  courseRow: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 12, marginBottom: 8 },
  courseText: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  launchBtn: { borderRadius: 16, overflow: 'hidden', marginTop: 20 },
  launchBtnGradient: { padding: 16, alignItems: 'center' },
  launchBtnText: { color: '#000', fontWeight: '700', fontSize: 15 },
  replaceBtn: { padding: 14, alignItems: 'center', marginTop: 8 },
  replaceBtnText: { color: 'rgba(255,255,255,0.35)', fontSize: 13 },
});
