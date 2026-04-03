// src/screens/LandingScreen.js
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import MetalTile from '../components/MetalTile';
import { METALS } from '../services/metalPricesService';
import { colors, spacing, radius } from '../theme/colors';

export default function LandingScreen({ navigation }) {
  const handleTilePress = ({ metal, data, lastUpdated }) => {
    navigation.navigate('Details', { metal, data, lastUpdated: lastUpdated?.toISOString() });
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>SimplifyMetals</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Hero subtitle */}
        <LinearGradient
          colors={['rgba(200,153,42,0.15)', 'transparent']}
          style={styles.heroBanner}
        >
          <Text style={styles.heroTitle}>Precious Metals</Text>
          <Text style={styles.heroSubtitle}>
            Real-time INR prices · Auto-refreshes every 30s
          </Text>
        </LinearGradient>

        {/* 2×2 Grid of metal tiles */}
        <Text style={styles.sectionLabel}>TODAY'S PRICES</Text>
        <View style={styles.grid}>
          <View style={styles.row}>
            <MetalTile metal={METALS[0]} onPress={handleTilePress} />
            <MetalTile metal={METALS[1]} onPress={handleTilePress} />
          </View>
          <View style={styles.row}>
            <MetalTile metal={METALS[2]} onPress={handleTilePress} />
            <MetalTile metal={METALS[3]} onPress={handleTilePress} />
          </View>
        </View>

        {/* Disclaimer */}
        <Text style={styles.disclaimer}>
          Prices are indicative and sourced from GoldAPI.io. Not financial advice.
          Each tile fetches independently.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  appName: {
    color: colors.goldLight,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  date: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34,197,94,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.25)',
    gap: 6,
  },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#22C55E' },
  liveText: { color: '#4ADE80', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  heroBanner: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  heroTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  heroSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  grid: { paddingHorizontal: spacing.xs },
  row: { flexDirection: 'row' },
  disclaimer: {
    color: colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.lg,
    lineHeight: 16,
  },
});
