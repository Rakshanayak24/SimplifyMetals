// src/components/MetalTile.js
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMetalPrice } from '../hooks/useMetalPrice';
import { colors, spacing, radius } from '../theme/colors';

function formatINR(value) {
  if (!value) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatTime(date) {
  if (!date) return '';
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function MetalTile({ metal, onPress }) {
  const { data, loading, error, refetch, lastUpdated } = useMetalPrice(metal.key);

  // Pulse animation for the live dot
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  // Shimmer on data update
  const flash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (data) {
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(flash, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  }, [data]);

  const bgOpacity = flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.15] });

  return (
    <TouchableOpacity
      onPress={() => data && onPress({ metal, data, lastUpdated })}
      activeOpacity={0.85}
      style={styles.wrapper}
      disabled={loading || !!error}
    >
      <LinearGradient
        colors={metal.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Flash overlay on refresh */}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: bgOpacity, borderRadius: radius.lg }]} />

        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.metalInfo}>
            <Text style={styles.emoji}>{metal.emoji}</Text>
            <View>
              <Text style={styles.metalName}>{metal.name}</Text>
              <Text style={styles.purity}>{metal.purity}</Text>
            </View>
          </View>
          <View style={styles.symbolBadge}>
            <Text style={styles.symbol}>{metal.symbol}</Text>
          </View>
        </View>

        {/* Price area */}
        {loading ? (
          <View style={styles.loadingArea}>
            <ActivityIndicator size="small" color={metal.lightColor} />
            <Text style={[styles.loadingText, { color: metal.lightColor }]}>Fetching live price…</Text>
          </View>
        ) : error ? (
          <View style={styles.errorArea}>
            <Text style={styles.errorText}>⚠ {error}</Text>
            <TouchableOpacity onPress={refetch} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.priceArea}>
            <Text style={styles.price10g}>{formatINR(data.price_inr_per_10g)}</Text>
            <Text style={styles.per10g}>per 10g</Text>
            <Text style={styles.priceGram}>{formatINR(data.price_inr_per_gram)} / gram</Text>
          </View>
        )}

        {/* Footer: change + live timestamp */}
        <View style={styles.footer}>
          {data && (
            <View style={[styles.changePill, { backgroundColor: data.change_pct >= 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)' }]}>
              <Text style={[styles.changeText, { color: data.change_pct >= 0 ? '#4ADE80' : '#F87171' }]}>
                {data.change_pct >= 0 ? '▲' : '▼'} {Math.abs(data.change_pct).toFixed(2)}%
              </Text>
            </View>
          )}
          <View style={styles.liveRow}>
            <Animated.View style={[styles.liveDot, { opacity: pulse, backgroundColor: loading ? '#9CA3AF' : '#4ADE80' }]} />
            <Text style={[styles.liveTime, { color: metal.lightColor }]}>
              {lastUpdated ? formatTime(lastUpdated) : 'Loading…'}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    margin: spacing.sm,
    borderRadius: radius.lg,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  gradient: {
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 180,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metalInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  emoji: { fontSize: 26 },
  metalName: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  purity: { color: 'rgba(255,255,255,0.65)', fontSize: 11, marginTop: 1 },
  symbolBadge: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  symbol: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  loadingArea: { alignItems: 'center', paddingVertical: spacing.md, gap: spacing.sm },
  loadingText: { fontSize: 12 },
  errorArea: { alignItems: 'center', gap: spacing.sm },
  errorText: { color: '#FCA5A5', fontSize: 12, textAlign: 'center' },
  retryBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full },
  retryText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  priceArea: { gap: 2 },
  price10g: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  per10g: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  priceGram: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500', marginTop: 2 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  changePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  changeText: { fontSize: 11, fontWeight: '700' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveTime: { fontSize: 10, fontWeight: '500' },
});
