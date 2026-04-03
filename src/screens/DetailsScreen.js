// src/screens/DetailsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useMetalPrice } from '../hooks/useMetalPrice';
import { colors, spacing, radius } from '../theme/colors';

function formatINR(value) {
  if (!value && value !== 0) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatUSD(value) {
  if (!value && value !== 0) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDateTime(isoString) {
  if (!isoString) return { date: '—', time: '—' };
  const d = new Date(isoString);
  return {
    date: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }),
    time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

function InfoRow({ label, value, valueColor, highlight }) {
  return (
    <View style={[styles.infoRow, highlight && styles.infoRowHighlight]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

export default function DetailsScreen({ route, navigation }) {
  const { metal, lastUpdated: passedTimestamp } = route.params;
  const { data, loading, error, refetch, lastUpdated } = useMetalPrice(metal.key);

  const dt = formatDateTime(lastUpdated?.toISOString() || passedTimestamp);
  const USD_TO_INR = 83.5;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header with gradient */}
      <LinearGradient
        colors={[...metal.gradientColors, colors.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backArrow}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.heroContent}>
          <Text style={styles.heroEmoji}>{metal.emoji}</Text>
          <View>
            <Text style={styles.heroMetal}>{metal.name}</Text>
            <Text style={styles.heroPurity}>{metal.purity}</Text>
          </View>
          <View style={styles.symbolBig}>
            <Text style={[styles.symbolText, { color: metal.lightColor }]}>{metal.symbol}</Text>
          </View>
        </View>

        {/* Big price hero */}
        {loading ? (
          <View style={styles.heroLoading}>
            <ActivityIndicator size="large" color={metal.lightColor} />
            <Text style={[styles.heroLoadingText, { color: metal.lightColor }]}>Fetching price…</Text>
          </View>
        ) : error ? (
          <View style={styles.heroError}>
            <Text style={styles.heroErrorText}>⚠ {error}</Text>
            <TouchableOpacity onPress={refetch} style={styles.retryBtn}>
              <Text style={styles.retryText}>↻ Retry</Text>
            </TouchableOpacity>
          </View>
        ) : data ? (
          <View style={styles.heroPriceBlock}>
            <Text style={styles.heroPricePer10g}>{formatINR(data.price_inr_per_10g)}</Text>
            <Text style={[styles.heroPer10g, { color: metal.lightColor }]}>per 10 grams</Text>
            <View style={[styles.changeChip, { backgroundColor: data.change_pct >= 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)' }]}>
              <Text style={{ color: data.change_pct >= 0 ? '#4ADE80' : '#F87171', fontWeight: '700', fontSize: 13 }}>
                {data.change_pct >= 0 ? '▲' : '▼'} {Math.abs(data.change_pct).toFixed(2)}% today
              </Text>
            </View>
          </View>
        ) : null}
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Last updated bar */}
        <View style={styles.updatedBar}>
          <View style={styles.liveDot} />
          <Text style={styles.updatedText}>
            Last updated: {dt.time} · {dt.date}
          </Text>
          <TouchableOpacity onPress={refetch} style={styles.refreshBtn}>
            <Text style={[styles.refreshText, { color: metal.accentColor }]}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Price breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Price Breakdown (INR)</Text>
          {data && (
            <>
              <InfoRow label="Per Gram" value={formatINR(data.price_inr_per_gram)} highlight />
              <InfoRow label="Per 10 Grams" value={formatINR(data.price_inr_per_10g)} highlight />
              <InfoRow label="Per Troy Ounce (USD)" value={formatUSD(data.price_usd_per_oz)} />
            </>
          )}
          {loading && <ActivityIndicator color={metal.accentColor} style={{ marginVertical: spacing.md }} />}
          {error && <Text style={styles.errorText}>Unable to load price breakdown.</Text>}
        </View>

        {/* Market data */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Market Data</Text>
          {data && (
            <>
              <InfoRow label="Today's Open" value={formatUSD(data.open_usd)} />
              <InfoRow label="Previous Close" value={formatUSD(data.prev_close_usd)} />
              <InfoRow
                label="Day Change"
                value={`${data.change_pct >= 0 ? '+' : ''}${data.change_pct.toFixed(2)}%`}
                valueColor={data.change_pct >= 0 ? '#4ADE80' : '#F87171'}
              />
              <InfoRow label="Data Source" value={data.source === 'goldapi' ? 'GoldAPI.io (Live)' : 'Mock (Demo)'} />
            </>
          )}
          {loading && <ActivityIndicator color={metal.accentColor} style={{ marginVertical: spacing.md }} />}
          {error && <Text style={styles.errorText}>Unable to load market data.</Text>}
        </View>

        {/* Date & time */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Date & Time</Text>
          <InfoRow label="Today's Date" value={dt.date} />
          <InfoRow label="Last Fetched" value={dt.time} />
          <InfoRow label="Refresh Interval" value="Every 30 seconds" />
          <InfoRow label="Exchange Rate" value="1 USD ≈ ₹83.50" />
        </View>

        {/* Disclaimer */}
        <Text style={styles.disclaimer}>
          Prices shown are indicative and for informational purposes only.{'\n'}
          Source: GoldAPI.io · INR converted at live approximate rate.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  heroGradient: { paddingBottom: spacing.lg },
  backBtn: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  backArrow: { color: 'rgba(255,255,255,0.8)', fontSize: 15, fontWeight: '600' },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  heroEmoji: { fontSize: 36 },
  heroMetal: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  heroPurity: { color: 'rgba(255,255,255,0.65)', fontSize: 13 },
  symbolBig: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  symbolText: { fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  heroLoading: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  heroLoadingText: { fontSize: 14 },
  heroError: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm },
  heroErrorText: { color: '#FCA5A5', fontSize: 14 },
  retryBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: radius.full },
  retryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  heroPriceBlock: { paddingHorizontal: spacing.md, gap: spacing.xs },
  heroPricePer10g: { color: '#fff', fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  heroPer10g: { fontSize: 13, fontWeight: '500' },
  changeChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginTop: spacing.xs,
  },
  scroll: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  updatedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 8,
  },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#22C55E' },
  updatedText: { color: colors.textSecondary, fontSize: 11, flex: 1 },
  refreshBtn: { paddingHorizontal: 10, paddingVertical: 4 },
  refreshText: { fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  cardTitle: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoRowHighlight: { backgroundColor: 'rgba(200,153,42,0.05)', borderRadius: 6, paddingHorizontal: 6 },
  infoLabel: { color: colors.textSecondary, fontSize: 13 },
  infoValue: { color: colors.text, fontSize: 14, fontWeight: '600' },
  errorText: { color: colors.error, fontSize: 13, textAlign: 'center', marginVertical: spacing.sm },
  disclaimer: {
    color: colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: spacing.sm,
  },
});
