import React from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function PrototypeBanner({ tone = 'steel', title, children }) {
  const { t } = useLanguage();
  const displayTitle = title || t('common.localPrototype');
  const cls =
    tone === 'amber' ? 'proto-notice amber' : tone === 'dark' ? 'proto-notice dark' : 'proto-notice';
  return (
    <div className={cls} role="note">
      <Info size={16} />
      <div>
        <strong>{displayTitle}:</strong> {children}
      </div>
    </div>
  );
}
