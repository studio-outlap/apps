import React from 'react';
import { ScoringPanelsProvider } from './panels';
import { ScoringUiProvider } from './ui';

export function ScoringProviders({ children }: { children: React.ReactNode }) {
  return (
    <ScoringUiProvider>
      <ScoringPanelsProvider>{children}</ScoringPanelsProvider>
    </ScoringUiProvider>
  );
}
