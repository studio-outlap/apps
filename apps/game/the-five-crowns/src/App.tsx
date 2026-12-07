import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AboutScreen, TestBanner, UpdateBanner, themeFor } from '@studio-outlap/core';

type Screen = 'home' | 'about';

export default function App() {
  const scheme = useColorScheme();
  const theme = themeFor(scheme === 'dark' ? 'dark' : 'light');
  const [screen, setScreen] = useState<Screen>('home');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <StatusBar style={theme.name === 'dark' ? 'light' : 'dark'} />
        <TestBanner theme={theme} />
        {screen === 'home' ? (
          <Home theme={theme} onAbout={() => setScreen('about')} />
        ) : (
          <View style={{ flex: 1 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setScreen('home')}
              style={styles.back}
            >
              <Text style={{ color: theme.accent, fontSize: 16, fontWeight: '700' }}>
                ← Retour
              </Text>
            </Pressable>
            <AboutScreen theme={theme} />
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Home({
  theme,
  onAbout,
}: {
  theme: ReturnType<typeof themeFor>;
  onAbout: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={[styles.crown, { color: theme.accentInk }]}>♛</Text>
      <Text style={[styles.h1, { color: theme.fg }]}>Les 5 Rois</Text>
      <Text style={[styles.sub, { color: theme.muted }]}>
        Le compteur de points du jeu de cartes.
      </Text>
      <View style={styles.suits}>
        {['♠', '♣', '♦', '♥', '★'].map((s) => (
          <Text key={s} style={[styles.suit, { color: theme.accent }]}>
            {s}
          </Text>
        ))}
      </View>

      <UpdateBanner theme={theme} />

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <Text style={[styles.cardTitle, { color: theme.fg }]}>Installation en cours</Text>
        <Text style={[styles.cardText, { color: theme.muted }]}>
          Cette première version sert à vérifier que la fabrication, la signature et la
          mise à jour automatique fonctionnent bien sur ton téléphone. Les écrans de jeu
          arriveront par les prochaines mises à jour, directement ici.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onAbout}
        style={[styles.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={[styles.btnTxt, { color: theme.bg }]}>À propos</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 10, alignItems: 'stretch', paddingBottom: 48 },
  crown: { fontSize: 52, textAlign: 'center' },
  h1: { fontSize: 34, fontWeight: '700', textAlign: 'center' },
  sub: { fontSize: 15, textAlign: 'center' },
  suits: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginVertical: 10 },
  suit: { fontSize: 22 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 8, marginTop: 6 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardText: { fontSize: 14, lineHeight: 21 },
  btn: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  btnTxt: { fontSize: 17, fontWeight: '700' },
  back: { paddingHorizontal: 16, paddingTop: 10 },
});
