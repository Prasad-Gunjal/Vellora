const DISCOUNT_TIERS = [15, 20, 25, 30, 35, 40];

const hashCode = (value) => {
  let hash = 0;
  const text = String(value || 'product');
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
};

/**
 * Returns consistent pricing, MRP, discount %, savings, and offer badge
 * for any product (uses product.discount / product.mrp when present, otherwise
 * computes a deterministic catalog discount).
 */
export const getProductPricing = (productOrId, rawPrice) => {
  const isObj = typeof productOrId === 'object' && productOrId !== null;
  const id = isObj ? productOrId._id || productOrId.name : productOrId;
  const price = Number(isObj ? productOrId.price : rawPrice) || 0;

  if (price <= 0) {
    return { price: 0, mrp: 0, discountPercent: 0, savings: 0, offerLabel: '' };
  }

  const explicitDiscount = isObj ? Number(productOrId.discount) : 0;
  const explicitMrp = isObj ? Number(productOrId.mrp) : 0;

  let discountPercent = 0;
  let mrp = price;

  if (explicitMrp > price) {
    mrp = Math.round(explicitMrp);
    discountPercent = Math.round(((mrp - price) / mrp) * 100);
  } else if (explicitDiscount > 0 && explicitDiscount < 90) {
    discountPercent = Math.round(explicitDiscount);
    mrp = Math.round(price / (1 - discountPercent / 100));
  } else {
    const seed = hashCode(id);
    discountPercent = DISCOUNT_TIERS[seed % DISCOUNT_TIERS.length];
    mrp = Math.round((price / (1 - discountPercent / 100)) / 10) * 10;
  }

  const savings = Math.max(0, mrp - price);
  const offerLabel =
    discountPercent >= 35
      ? 'Limited Time Deal'
      : discountPercent >= 25
      ? 'Special Offer'
      : 'Season Saver';

  return { price, mrp, discountPercent, savings, offerLabel };
};

export const getExpectedDeliveryDate = (daysAhead = 4) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
};

export const getProductOffers = (pricing, deliveryFee = 400, currency = '₹') => [
  {
    badge: 'Bank Offer',
    text: 'Get 10% instant discount up to ₹500 on Credit & Debit Cards via Stripe.',
  },
  {
    badge: 'Partner Offer',
    text: `Extra ₹${Math.min(200, Math.round(pricing.price * 0.1) || 100)} off on your next order above ₹1,499.`,
  },
  {
    badge: 'Delivery Offer',
    text: `Standard delivery at flat ${currency}${deliveryFee}. Cash on Delivery & 7-day replacement available.`,
  },
  {
    badge: 'Bulk Saver',
    text: 'Buy 2 or more sizes together to save on combined shipping charges.',
  },
];
