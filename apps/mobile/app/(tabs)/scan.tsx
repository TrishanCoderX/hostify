import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Camera, Scan, Upload, Star, Clock, ArrowRight } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

type Phase = 'idle' | 'scanning' | 'result';

const ingredients = ['Eggs × 6', 'Heavy Cream', 'Parmesan', 'Pancetta', 'Spaghetti', 'Garlic', 'Truffle Oil', 'Lemon × 2'];
const meals = [
  { name: 'Truffle Carbonara', time: 20, wow: 9.4, emoji: '🍝' },
  { name: 'Brown Butter Pasta', time: 15, wow: 8.6, emoji: '🧈' },
  { name: 'Pancetta Frittata', time: 25, wow: 8.2, emoji: '🥚' },
];

export default function ScanScreen() {
  const [phase, setPhase] = useState<Phase>('idle');

  const handleScan = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhase('scanning');
      setTimeout(() => setPhase('result'), 2500);
    }
  };

  const handleUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhase('scanning');
      setTimeout(() => setPhase('result'), 2500);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#001a10', '#0A0A0B']} locations={[0, 0.5]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <Scan size={12} color="#10B981" />
            <Text style={styles.badgeText}>SMART FRIDGE AI</Text>
          </View>
          <Text style={styles.title}>What's in{'\n'}Your Fridge?</Text>
          <Text style={styles.subtitle}>Take a photo, get gourmet hosting ideas instantly</Text>
        </View>

        {phase === 'idle' && (
          <Animated.View entering={FadeIn} style={styles.actions}>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleScan} activeOpacity={0.85}>
              <LinearGradient colors={['#10B981', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGradient}>
                <Camera size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Scan My Fridge</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleUpload} activeOpacity={0.8}>
              <Upload size={16} color="rgba(255,255,255,0.5)" />
              <Text style={styles.secondaryBtnText}>Upload Photo</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {phase === 'scanning' && (
          <Animated.View entering={FadeIn} style={styles.scanningState}>
            <View style={styles.scanRing}>
              <Scan size={32} color="#10B981" />
            </View>
            <Text style={styles.scanningText}>Detecting Ingredients...</Text>
            <Text style={styles.scanningSubtext}>AI vision is analyzing your fridge</Text>
          </Animated.View>
        )}

        {phase === 'result' && (
          <ScrollView style={styles.results} showsVerticalScrollIndicator={false} contentContainerStyle={styles.resultsContent}>
            {/* Detected */}
            <Animated.View entering={FadeInDown.delay(100)} style={styles.card}>
              <Text style={styles.cardTitle}>🔍 Detected {ingredients.length} Ingredients</Text>
              <View style={styles.tags}>
                {ingredients.map((i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{i}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>

            {/* Meals */}
            <Text style={styles.mealsTitle}>🍳 AI-Generated Ideas</Text>
            {meals.map((meal, i) => (
              <Animated.View key={meal.name} entering={FadeInDown.delay(200 + i * 100)}>
                <TouchableOpacity style={styles.mealCard} activeOpacity={0.85}>
                  <BlurView intensity={20} tint="dark" style={styles.mealBlur}>
                    <View style={styles.mealLeft}>
                      <Text style={styles.mealEmoji}>{meal.emoji}</Text>
                      <View>
                        <Text style={styles.mealName}>{meal.name}</Text>
                        <View style={styles.mealMeta}>
                          <Clock size={11} color="rgba(255,255,255,0.3)" />
                          <Text style={styles.mealTime}>{meal.time} min</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.mealRight}>
                      <View style={styles.wowBadge}>
                        <Star size={10} color="#D4AF37" fill="#D4AF37" />
                        <Text style={styles.wowText}>{meal.wow}</Text>
                      </View>
                      <ArrowRight size={14} color="rgba(255,255,255,0.3)" />
                    </View>
                  </BlurView>
                </TouchableOpacity>
              </Animated.View>
            ))}

            <TouchableOpacity style={styles.resetBtn} onPress={() => setPhase('idle')}>
              <Text style={styles.resetBtnText}>Scan Again</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0B' },
  safe: { flex: 1 },
  header: { padding: 24, paddingTop: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.25)', borderRadius: 100, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start', marginBottom: 16 },
  badgeText: { color: '#10B981', fontSize: 10, fontWeight: '600', letterSpacing: 1.5 },
  title: { color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 36, marginBottom: 10 },
  subtitle: { color: 'rgba(255,255,255,0.4)', fontSize: 14, lineHeight: 20 },
  actions: { padding: 24, gap: 12 },
  primaryBtn: { borderRadius: 18, overflow: 'hidden' },
  btnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.03)' },
  secondaryBtnText: { color: 'rgba(255,255,255,0.5)', fontSize: 15, fontWeight: '500' },
  scanningState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  scanRing: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 2, borderColor: 'rgba(16,185,129,0.3)', alignItems: 'center', justifyContent: 'center' },
  scanningText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  scanningSubtext: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
  results: { flex: 1 },
  resultsContent: { padding: 20, paddingBottom: 120 },
  card: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', padding: 18, marginBottom: 20 },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.25)', borderRadius: 100, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { color: '#10B981', fontSize: 12, fontWeight: '500' },
  mealsTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 12 },
  mealCard: { borderRadius: 18, overflow: 'hidden', marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  mealBlur: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  mealLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mealEmoji: { fontSize: 28 },
  mealName: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 4 },
  mealMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mealTime: { color: 'rgba(255,255,255,0.35)', fontSize: 12 },
  mealRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wowBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(212,175,55,0.1)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)', borderRadius: 100, paddingHorizontal: 8, paddingVertical: 4 },
  wowText: { color: '#D4AF37', fontSize: 12, fontWeight: '700' },
  resetBtn: { marginTop: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, alignItems: 'center' },
  resetBtnText: { color: 'rgba(255,255,255,0.5)', fontSize: 15 },
});
