/* ==========================================================================
   THE BEAUTY MIDRAND — SINGLE SOURCE OF TRUTH CATALOG (LIVE FRESHA SYNC)
   56 live Fresha treatments across 8 categories + exact enhancement variants.
   Edit a price, duration, or shade here once and it updates everywhere.
   ========================================================================== */
window.BeautyCatalog = (function () {
  'use strict';

  var FRESHA_URL = 'https://www.fresha.com/a/the-beauty-midrand-midrand-230-pretorius-street-mfqm803a';
  var WHATSAPP_NUM = '27815942178';

  var categories = [
    { id: 'face', label: 'Face & Brows' },
    { id: 'hands', label: 'Hands' },
    { id: 'enhance', label: 'Nail Enhancements' },
    { id: 'feet', label: 'Feet & Pedi Peel' },
    { id: 'waxing', label: 'Waxing' },
    { id: 'soak', label: 'Soak-offs' },
    { id: 'family', label: 'Gents, Teens & Kids' },
    { id: 'extras', label: 'Add-ons' },
    { id: 'all', label: 'All' }
  ];

  var treatments = [
    /* Facials & Tinting (6) */
    { id: 'face-double-whammy', cat: 'face', group: 'Facials', name: 'Double whammy', duration: '1 hr', minutes: 60, price: 850 },
    { id: 'face-initiation-peel', cat: 'face', group: 'Facials', name: 'Initiation Peel Treatment', duration: '45 min', minutes: 45, price: 500 },
    { id: 'face-rapid-rejuv', cat: 'face', group: 'Facials', name: 'Rapid Rejuvenation Treatment', duration: '1 hr', minutes: 60, price: 550 },
    { id: 'face-power-peel', cat: 'face', group: 'Facials', name: '30% Power Peel Treatment', duration: '1 hr', minutes: 60, price: 600 },
    { id: 'face-brow-tint', cat: 'face', group: 'Tinting', name: 'Brow tint', duration: '15 min', minutes: 15, price: 60 },
    { id: 'face-brow-wax-tint', cat: 'face', group: 'Tinting', name: 'Brow wax/tweeze & tint', duration: '30 min', minutes: 30, price: 140 },

    /* Hands (4) */
    { id: 'hands-buff-paint', cat: 'hands', group: 'Hands', name: 'Buff and paint nail polish (no gel)', duration: '30 min', minutes: 30, price: 160 },
    { id: 'hands-gel', cat: 'hands', group: 'Hands', name: 'Gel polish hands', duration: '1 hr', minutes: 60, price: 300, from: true },
    { id: 'hands-full-mani', cat: 'hands', group: 'Hands', name: 'Full mani (no paint)', duration: '45 min', minutes: 45, price: 210, from: true },
    { id: 'hands-full-mani-gel', cat: 'hands', group: 'Hands', name: 'Full mani (gel polish)', duration: '1 hr 15 min', minutes: 75, price: 360 },

    /* Nail Enhancements (4 — with live Fresha variants) */
    { id: 'enhance-overlay', cat: 'enhance', group: 'Nail Enhancement', name: 'Overlay + gel polish', duration: '2 hr', minutes: 120, price: 340, from: true, variants: 'Short R340 · Medium R360 · Long R380' },
    { id: 'enhance-tips-poly', cat: 'enhance', group: 'Nail Enhancement', name: 'Tips with polygel/acrylic & gel polish', duration: '2 hr', minutes: 120, price: 360, from: true, variants: 'Short R360 · Medium R385 · Long R405' },
    { id: 'enhance-soft-gel', cat: 'enhance', group: 'Nail Enhancement', name: 'Soft gel tips', duration: '1 hr 15–1 hr 30', minutes: 85, price: 340, from: true, variants: 'Short R340 · Medium R360 · Long R390' },
    { id: 'enhance-fills', cat: 'enhance', group: 'Nail Enhancement', name: 'Fills — Polygel/acrylic + gel', duration: '1 hr 30–1 hr 45', minutes: 100, price: 330, from: true, variants: '2 wks R330 · 3 wks R350 · 4 wks R370 · 4+ wks w/ soak-off R450' },

    /* Feet & Pedi Peel (7) */
    { id: 'feet-gel', cat: 'feet', group: 'Feet & Gel Polish', name: 'Gel polish feet', duration: '45 min', minutes: 45, price: 200 },
    { id: 'feet-full-pedi', cat: 'feet', group: 'Feet & Gel Polish', name: 'Full pedi (no paint)', duration: '45 min', minutes: 45, price: 290 },
    { id: 'feet-full-pedi-polish', cat: 'feet', group: 'Feet & Gel Polish', name: 'Full pedi (nail polish)', duration: '1 hr 15 min', minutes: 75, price: 320 },
    { id: 'feet-full-pedi-gel', cat: 'feet', group: 'Feet & Gel Polish', name: 'Full pedi (gel polish)', duration: '1 hr 30 min', minutes: 90, price: 390 },
    { id: 'feet-full-pedi-paraffin', cat: 'feet', group: 'Feet & Gel Polish', name: 'Full pedi, gel polish & paraffin wax', duration: '1 hr 30 min', minutes: 90, price: 450 },
    { id: 'feet-pedi-peel', cat: 'feet', group: 'Pedi Peel', name: 'Pedi peel (no paint)', duration: '1 hr', minutes: 60, price: 350 },
    { id: 'feet-pedi-peel-gel', cat: 'feet', group: 'Pedi Peel', name: 'Pedi peel (gel polish)', duration: '1 hr 45 min', minutes: 105, price: 450 },

    /* Waxing (16 — full live Fresha list including leg & arm waxing) */
    { id: 'wax-brow', cat: 'waxing', group: 'Face Waxing', name: 'Brow wax', duration: '15 min', minutes: 15, price: 110 },
    { id: 'wax-lip-chin', cat: 'waxing', group: 'Face Waxing', name: 'Lip/chin', duration: '15 min', minutes: 15, price: 100 },
    { id: 'wax-brow-lip', cat: 'waxing', group: 'Face Waxing', name: 'Brow & lip', duration: '30 min', minutes: 30, price: 160 },
    { id: 'wax-brow-lip-chin', cat: 'waxing', group: 'Face Waxing', name: 'Brow, lip & chin', duration: '30 min', minutes: 30, price: 220 },
    { id: 'wax-nose', cat: 'waxing', group: 'Face Waxing', name: 'Nose wax', duration: '15 min', minutes: 15, price: 90 },
    { id: 'wax-full-face', cat: 'waxing', group: 'Face Waxing', name: 'Full face wax', duration: '30 min', minutes: 30, price: 270 },
    { id: 'wax-underarm', cat: 'waxing', group: 'Body Waxing', name: 'Underarm', duration: '15 min', minutes: 15, price: 130 },
    { id: 'wax-stomach', cat: 'waxing', group: 'Body Waxing', name: 'Stomach', duration: '15 min', minutes: 15, price: 130 },
    { id: 'wax-back', cat: 'waxing', group: 'Body Waxing', name: 'Wax back (ladies)', duration: '30 min', minutes: 30, price: 200 },
    { id: 'wax-bikini', cat: 'waxing', group: 'Body Waxing', name: 'Bikini', duration: '15 min', minutes: 15, price: 200 },
    { id: 'wax-brazilian', cat: 'waxing', group: 'Body Waxing', name: 'Brazilian', duration: '30 min', minutes: 30, price: 250 },
    { id: 'wax-hollywood', cat: 'waxing', group: 'Body Waxing', name: 'Hollywood', duration: '30 min', minutes: 30, price: 290 },
    { id: 'wax-half-leg', cat: 'waxing', group: 'Body Waxing', name: 'Half leg', duration: '15 min', minutes: 15, price: 200 },
    { id: 'wax-three-quarter-leg', cat: 'waxing', group: 'Body Waxing', name: 'Three quarter leg wax', duration: '30 min', minutes: 30, price: 220 },
    { id: 'wax-full-leg', cat: 'waxing', group: 'Body Waxing', name: 'Full leg', duration: '45 min', minutes: 45, price: 260 },
    { id: 'wax-full-arm', cat: 'waxing', group: 'Body Waxing', name: 'Full arm', duration: '30 min', minutes: 30, price: 200 },

    /* Soak-offs (6) */
    { id: 'soak-gel-hands', cat: 'soak', group: 'Soak Off', name: 'Soak off gel hands', duration: '15 min', minutes: 15, price: 70 },
    { id: 'soak-gel-feet', cat: 'soak', group: 'Soak Off', name: 'Soak off gel feet', duration: '15 min', minutes: 15, price: 70 },
    { id: 'soak-acrylic', cat: 'soak', group: 'Soak Off', name: 'Soak off acrylic/polygel', duration: '30 min', minutes: 30, price: 90 },
    { id: 'soak-only', cat: 'soak', group: 'Soak Off', name: 'Soak off only', duration: '45 min', minutes: 45, price: 120 },
    { id: 'soak-buff-shine', cat: 'soak', group: 'Soak Off', name: 'Soak off, buff & shine', duration: '40 min', minutes: 40, price: 140 },
    { id: 'soak-buff-paint', cat: 'soak', group: 'Soak Off', name: 'Soak off, buff & paint nail polish', duration: '45 min', minutes: 45, price: 170 },

    /* Gents, Teens & Kids (8) */
    { id: 'fam-gents-mani', cat: 'family', group: 'Gents', name: 'Gents mani', duration: '45 min', minutes: 45, price: 200 },
    { id: 'fam-gents-pedi', cat: 'family', group: 'Gents', name: 'Gents pedi', duration: '1 hr', minutes: 60, price: 290 },
    { id: 'fam-gents-mani-gel', cat: 'family', group: 'Gents', name: 'Gents mani + gel', duration: '1 hr 10 min', minutes: 70, price: 280 },
    { id: 'fam-teens-feet', cat: 'family', group: 'Teens (13–18)', name: 'Gel polish feet', duration: '30 min', minutes: 30, price: 190 },
    { id: 'fam-kids-mani', cat: 'family', group: 'Kiddies', name: 'Mini mani', duration: '30 min', minutes: 30, price: 130 },
    { id: 'fam-kids-pedi', cat: 'family', group: 'Kiddies', name: 'Mini pedi', duration: '45 min', minutes: 45, price: 160 },
    { id: 'fam-kids-gel-hands', cat: 'family', group: 'Kiddies', name: 'Gel polish (hands)', duration: '45 min', minutes: 45, price: 270 },
    { id: 'fam-kids-gel-feet', cat: 'family', group: 'Kiddies', name: 'Gel polish (feet)', duration: '30 min', minutes: 30, price: 170 },

    /* Add-ons (5) */
    { id: 'extra-diamante', cat: 'extras', group: 'Add Ons', name: 'Diamante per nail', duration: '5 min', minutes: 5, price: 5 },
    { id: 'extra-nail-art', cat: 'extras', group: 'Add Ons', name: 'Nail art', duration: '5 min', minutes: 5, price: 10 },
    { id: 'extra-repair', cat: 'extras', group: 'Add Ons', name: 'Nail repair', duration: '15 min', minutes: 15, price: 45 },
    { id: 'extra-paraffin', cat: 'extras', group: 'Add Ons', name: 'Paraffin dip', duration: '15 min', minutes: 15, price: 120 },
    { id: 'extra-reglaze', cat: 'extras', group: 'Add Ons', name: 'Reglaze', duration: '15 min', minutes: 15, price: 100 }
  ];

  var shades = [
    { id: 'nude-silk', name: 'Nude Silk', hex: '#D9A48F', hi: '#EAC2B2', lo: '#AF7865', note: 'Warm sheer camel-nude', recId: 'hands-gel' },
    { id: 'blush-petal', name: 'Blush Petal', hex: '#E6A7AA', hi: '#F5C9CB', lo: '#BA797D', note: 'Soft sunlit rosewater pink', recId: 'hands-gel' },
    { id: 'pearl-milk', name: 'Milky Quartz', hex: '#ECE7E1', hi: '#FFFFFF', lo: '#C9C2B9', note: 'Translucent clean porcelain', recId: 'hands-gel' },
    { id: 'mocha-glaze', name: 'Espresso', hex: '#5A3D31', hi: '#7D5B4C', lo: '#331F17', note: 'Rich roasted dark cocoa', recId: 'enhance-overlay' },
    { id: 'terracotta', name: 'Terracotta', hex: '#D96B59', hi: '#EE8F7F', lo: '#A74435', note: 'Sun-baked Joburg coral', recId: 'hands-gel' },
    { id: 'rouge-velvet', name: 'Rouge Couture', hex: '#9E1B2B', hi: '#C93849', lo: '#630C17', note: 'Classic gallery crimson red', recId: 'hands-full-mani-gel' },
    { id: 'berry', name: 'Berry Velvet', hex: '#8B2E4E', hi: '#B04D6F', lo: '#5C1830', note: 'Plush crushed mulberry', recId: 'hands-full-mani-gel' },
    { id: 'oxblood', name: 'Oxblood Noir', hex: '#54141F', hi: '#7B2836', lo: '#2E070D', note: 'Deep cabernet couture', recId: 'enhance-overlay' },
    { id: 'midnight', name: 'Midnight Ink', hex: '#1E2744', hi: '#39466E', lo: '#0D1224', note: 'Velvet indigo evening tone', recId: 'enhance-tips-poly' },
    { id: 'french', name: 'Classic French', hex: '#EBCBC0', hi: '#F7DFD6', lo: '#C79F92', note: 'Sheer blush base with crisp white tip', french: true, recId: 'enhance-overlay' }
  ];

  var conciergeMatrix = {
    'short:glow': { title: 'The Express Radiance', note: 'Gentle first-time peel plus neat brow definition.', ids: ['face-initiation-peel', 'face-brow-tint'] },
    'short:calm': { title: 'The Smooth Refresh', note: 'Quick essential grooming with silky-smooth finish.', ids: ['wax-brazilian', 'wax-underarm'] },
    'short:nails': { title: 'The Crisp Gel Refresh', note: 'Long-lasting gel polish for feet with warm paraffin dip.', ids: ['feet-gel'] },
    'short:reset': { title: 'The Midday Polish', note: 'Full manicure prep paired with brow wax and tint.', ids: ['hands-full-mani', 'face-brow-wax-tint'] },

    'hour:glow': { title: 'The Clinical Glow', note: 'Our signature resurfacing rejuvenation facial.', ids: ['face-rapid-rejuv'] },
    'hour:calm': { title: 'The Smooth Body Prep', note: 'Full leg and underarm waxing in one streamlined visit.', ids: ['wax-full-leg', 'wax-underarm'] },
    'hour:nails': { title: 'The Signature Mani', note: 'Full manicure with exfoliation, massage and gel polish.', ids: ['hands-full-mani-gel'] },
    'hour:reset': { title: 'The Peel & Brow Reset', note: '30% power peel paired with precision brow tinting.', ids: ['face-power-peel', 'face-brow-tint'] },

    'indulge:glow': { title: 'The Double Whammy Ritual', note: 'Intensive 50% power peel & mask plus brow sculpting.', ids: ['face-double-whammy', 'face-brow-wax-tint'] },
    'indulge:calm': { title: 'The Paraffin Pedi Escape', note: 'Full pedicure, gel polish, warm paraffin wax & full leg smooth.', ids: ['feet-full-pedi-paraffin', 'wax-full-leg'] },
    'indulge:nails': { title: 'The Hands & Feet Atelier', note: 'Structured gel overlay paired with our restorative pedi peel.', ids: ['enhance-overlay', 'feet-pedi-peel-gel'] },
    'indulge:reset': { title: 'The Complete Escape', note: 'Initiation peel, full mani with gel, and full pedi with gel.', ids: ['face-initiation-peel', 'hands-full-mani-gel', 'feet-full-pedi-gel'] }
  };

  var byId = {};
  treatments.forEach(function (t) { byId[t.id] = t; });

  return {
    FRESHA_URL: FRESHA_URL,
    WHATSAPP_NUM: WHATSAPP_NUM,
    categories: categories,
    treatments: treatments,
    byId: byId,
    shades: shades,
    conciergeMatrix: conciergeMatrix
  };
})();
