import React, { useState } from 'react';
import {
  Phone,
  Shield,
  BookOpen,
  FileCheck2,
  HeartHandshake,
  Edit3,
  Check,
  X,
} from 'lucide-react';
import {
  SAFETY_INFO_ARTICLES,
  WELFARE_INFO_ITEMS,
  INSURANCE_GUIDANCE_ITEMS,
} from '../../data/seedData';
import { PrototypeBanner } from '../PrototypeBanner';
import { useLanguage } from '../../i18n/LanguageContext';
import { initials } from '../../utils/format';

export function WorkerSupport({
  contacts,
  checklist,
  onUpdateContact,
  onToggleChecklist,
  onSimulatedCallToast,
}) {
  const { t, getContactRoleLabel, getContactAvailabilityLabel } = useLanguage();
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', relationship: '', phone: '' });
  const [contactError, setContactError] = useState(false);

  const completedCount = checklist.filter((item) => item.checked).length;

  const beginEdit = (contact) => {
    setEditingId(contact.id);
    setDraft({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
    });
    setContactError(false);
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!draft.name.trim() || !draft.phone.trim()) {
      setContactError(true);
      return;
    }
    onUpdateContact(editingId, {
      name: draft.name.trim(),
      relationship: draft.relationship.trim() || t('support.defaultRole'),
      phone: draft.phone.trim(),
    });
    setEditingId(null);
    setContactError(false);
  };

  const rightsItems = t('supportExtra.rightsItems') || [];
  const faqs = t('supportExtra.faqs') || [];
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <HeartHandshake size={13} />
            {t('support.eyebrow')}
          </div>
          <h1 className="page-title">{t('support.title')}</h1>
          <p className="page-desc">{t('support.desc')}</p>
        </div>
      </div>

      {/* Emergency Contacts (2 records) */}
      <section className="w-card" style={{ marginBottom: 20 }}>
        <div className="w-card-header">
          <div>
            <h2 className="w-card-title">{t('support.contactsTitle')}</h2>
            <p className="w-card-subtitle">{t('support.contactsSub')}</p>
          </div>
        </div>

        <div className="support-grid">
          {contacts.map((contact) => {
            const isEditing = editingId === contact.id;
            return (
              <div className="contact-card" key={contact.id}>
                {isEditing ? (
                  <form className="form-stack" style={{ gap: 10 }} onSubmit={saveEdit}>
                    <div className="field">
                      <label>{t('support.nameLabel')}</label>
                      <input
                        className="input"
                        value={draft.name}
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      />
                    </div>
                    <div className="field">
                      <label>{t('support.roleLabel')}</label>
                      <input
                        className="input"
                        value={draft.relationship}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, relationship: e.target.value }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label>{t('support.phoneLabel')}</label>
                      <input
                        className="input mono"
                        value={draft.phone}
                        onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                      />
                    </div>
                    {contactError && (
                      <div className="field-error">{t('support.contactError')}</div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="btn btn-primary btn-sm">
                        <Check size={14} /> {t('common.save')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingId(null)}
                      >
                        <X size={14} /> {t('common.cancel')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="contact-card-head">
                      <div className="contact-meta">
                        <div className="contact-avatar">{initials(contact.name)}</div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--navy-950)' }}>
                            {contact.name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {getContactRoleLabel(contact.relationship)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => beginEdit(contact)}
                        aria-label={t('support.editAria', { name: contact.name })}
                      >
                        <Edit3 size={14} />
                        {t('common.edit')}
                      </button>
                    </div>

                    <div className="mono" style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      {contact.phone}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {getContactAvailabilityLabel(contact.availability)}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onSimulatedCallToast(contact)}
                      >
                        <Phone size={14} />
                        {t('support.simulateCallBtn')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="support-grid">
        {/* Safety Information */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={18} color="var(--amber-600)" />
                {t('support.safetyTitle')}
              </h2>
              <p className="w-card-subtitle">{t('support.safetySub')}</p>
            </div>
          </div>
          <div className="form-stack" style={{ gap: 12 }}>
            {SAFETY_INFO_ARTICLES.map((item) => (
              <div className="info-item-card" key={item.id}>
                <h4>{t(`support.safetyArticles.${item.id}.title`)}</h4>
                <p>{t(`support.safetyArticles.${item.id}.body`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Documentation Checklist */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileCheck2 size={18} color="var(--safe-600)" />
                {t('support.checklistTitle')}
              </h2>
              <p className="w-card-subtitle">
                {t('support.checklistSub', { done: completedCount, total: checklist.length })}
              </p>
            </div>
            <span className={`status-pill ${completedCount === checklist.length ? 'safe' : 'steel'}`}>
              {completedCount}/{checklist.length}
            </span>
          </div>

          <div className="form-stack" style={{ gap: 10 }}>
            {checklist.map((item) => (
              <label
                key={item.id}
                className={`checklist-item${item.checked ? ' checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => onToggleChecklist(item.id)}
                />
                <span className="checklist-title" style={{ fontSize: '0.89rem', lineHeight: 1.4 }}>
                  {t(`support.checklistItems.${item.id}`) !== `support.checklistItems.${item.id}`
                    ? t(`support.checklistItems.${item.id}`)
                    : item.label}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Welfare Schemes */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={18} color="var(--steel-600)" />
                {t('support.welfareTitle')}
              </h2>
              <p className="w-card-subtitle">{t('support.welfareSub')}</p>
            </div>
          </div>
          <div className="form-stack" style={{ gap: 12 }}>
            {WELFARE_INFO_ITEMS.map((item) => (
              <div className="info-item-card" key={item.id}>
                <h4>{t(`support.welfareItems.${item.id}.title`)}</h4>
                <p>{t(`support.welfareItems.${item.id}.body`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Insurance Guidance */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <HeartHandshake size={18} color="var(--navy-700)" />
                {t('support.insuranceTitle')}
              </h2>
              <p className="w-card-subtitle">{t('support.insuranceSub')}</p>
            </div>
          </div>
          <div className="form-stack" style={{ gap: 12 }}>
            {INSURANCE_GUIDANCE_ITEMS.map((item) => (
              <div className="info-item-card" key={item.id}>
                <h4>{t(`support.insuranceItems.${item.id}.title`)}</h4>
                <p>{t(`support.insuranceItems.${item.id}.body`)}</p>
              </div>
            ))}
            <PrototypeBanner title={t('support.verifyTitle')}>
              {t('support.verifyBody')}
            </PrototypeBanner>
          </div>
        </section>

        {/* Workplace Rights */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">{t('supportExtra.rightsTitle')}</h2>
              <p className="w-card-subtitle">{t('supportExtra.rightsSub')}</p>
            </div>
          </div>
          <div className="form-stack" style={{ gap: 12 }}>
            {Array.isArray(rightsItems) &&
              rightsItems.map((item, idx) => (
                <div className="info-item-card" key={idx}>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </div>
              ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="w-card">
          <div className="w-card-header">
            <div>
              <h2 className="w-card-title">{t('supportExtra.faqTitle')}</h2>
              <p className="w-card-subtitle">{t('supportExtra.faqSub')}</p>
            </div>
          </div>
          <div className="form-stack" style={{ gap: 10 }}>
            {Array.isArray(faqs) &&
              faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="info-item-card"
                    style={{ cursor: 'pointer', padding: '12px 14px' }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        color: 'var(--navy-950)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <span>{item.q}</span>
                      <span style={{ color: 'var(--amber-600)' }}>{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <p style={{ marginTop: 8 }}>{item.a}</p>}
                  </div>
                );
              })}
          </div>
        </section>
      </div>
    </div>
  );
}
