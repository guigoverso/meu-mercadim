import type { TFunction } from 'i18next';

import { lineTotalCents } from '@/domain/purchase';
import type { Language, PurchaseItem } from '@/domain/types';
import { formatMeasure, formatMoney, formatNumber, formatQuantity } from '@/i18n';

/** Texts of one item row (T02 "Lista", design §7 and §9). */
export type ItemText = {
  readonly name: string;
  /** Right column: line total, or `null` without a price ("sem preço"). */
  readonly total: string | null;
  /** Second line: `2 × R$ 10,90 · 1 kg · era R$ 7,90`. */
  readonly details: string;
  /** Discount chip label: the reason, or the generic "promoção". `null` without a discount. */
  readonly dealLabel: string | null;
  /** Screen reader label (design §14). */
  readonly accessibilityLabel: string;
};

export function itemText(item: PurchaseItem, t: TFunction<'list'>, lang: Language): ItemText {
  const total = lineTotalCents(item);
  const price = item.unitPriceCents === null ? null : formatMoney(item.unitPriceCents, lang);
  const original = item.discount?.originalPriceCents ?? null;
  const originalText = original === null ? null : formatMoney(original, lang);
  const measure = item.measure ? formatMeasure(item.measure, lang) : null;

  const details = [
    price === null
      ? formatQuantity(item.quantity, lang)
      : t('item.unitPrice', { quantity: formatNumber(item.quantity, lang), price }),
    measure,
    originalText === null ? null : t('item.originalPrice', { price: originalText }),
  ]
    .filter((part): part is string => part !== null)
    .join(' · ');

  const reason = item.discount?.reason ?? null;
  const spoken = [
    price === null
      ? t('item.a11y.unpriced', { name: item.name, quantity: formatQuantity(item.quantity, lang) })
      : t('item.a11y.priced', {
          name: item.name,
          quantity: formatQuantity(item.quantity, lang),
          price,
        }),
    measure,
    total === null ? null : t('item.a11y.total', { total: formatMoney(total, lang) }),
    item.discount === null
      ? null
      : reason
        ? t('item.a11y.dealReason', { reason })
        : t('item.a11y.deal'),
    originalText === null ? null : t('item.a11y.originalPrice', { price: originalText }),
  ].filter((part): part is string => part !== null);

  return {
    name: item.name,
    total: total === null ? null : formatMoney(total, lang),
    details,
    dealLabel: item.discount === null ? null : (reason ?? t('item.deal')),
    accessibilityLabel: spoken.join(', '),
  };
}
