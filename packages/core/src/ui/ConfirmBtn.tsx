/** Bouton de suppression en 2 temps : le premier appui demande confirmation, le second agit. */
import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useI18n } from '../i18n';
import { Btn } from './Btn';

export function ConfirmBtn({
  label,
  onConfirm,
  style,
}: {
  label: string;
  onConfirm: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useI18n();
  const [armed, setArmed] = useState(false);
  return (
    <Btn
      sm
      ghost
      danger
      label={armed ? t('confirmdel') : label}
      onPress={() => (armed ? onConfirm() : setArmed(true))}
      style={style}
    />
  );
}
