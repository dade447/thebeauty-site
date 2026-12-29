/* ==========================================================================
   THE BEAUTY MIDRAND — SINGLE SOURCE OF TRUTH CATALOG
   All 49 Fresha treatments, Ritual Highlights, Gel Shades & Concierge Combos
   ========================================================================== */
window.BeautyCatalog = (function () {
  'use strict';

  var FRESHA_URL = 'https://www.fresha.com/a/the-beauty-midrand-midrand-230-pretorius-street-mfqm803a';
  var WHATSAPP_NUM = '27815942178';

  var categories = [
    { id: 'all', label: 'All Treatments' },
    { id: 'face', label: 'Face & Brows' },
    { id: 'hands', label: 'Hands' },
    { id: 'enhance', label: 'Nail Enhancements' },
    { id: 'feet', label: 'Feet' },
    { id: 'massage', label: 'Massage' },
    { id: 'waxing', label: 'Waxing' },
    { id: 'soak', label: 'Soak-offs' },
    { id: 'family', label: 'Gents, Teens & Kids' },
    { id: 'extras', label: 'Add-ons' }
  ];

  var treatments = [
    /* Face & brows */
    { id: 'face-double-whammy', cat: 'face', group: 'Facials & Peels', name: 'Double whammy', duration: '1 hr', minutes: 60, price: 850 },
    { id: 'face-initiation-peel', cat: 'face', group: 'Facials & Peels', name: 'Initiation peel treatment', duration: '45 min', minutes: 45, price: 500 },
    { id: 'face-rapid-rejuv', cat: 'face', group: 'Facials & Peels', name: 'Rapid rejuvenation treatment', duration: '1 hr', minutes: 60, price: 550 },
    { id: 'face-power-peel', cat: 'face', group: 'Facials & Peels', name: '30% power peel treatment', duration: '1 hr', minutes: 60, price: 600 },
    { id: 'face-back-cleanse', cat: 'face', group: 'Facials & Peels', name: 'Back cleanse treatment', duration: '45 min', minutes: 45, price: 400 },
    { id: 'face-lash-tint', cat: 'face', group: 'Tinting', name: 'Lash tint', duration: '15 min', minutes: 15, price: 80 },
    { id: 'face-brow-tint', cat: 'face', group: 'Tinting', name: 'Brow tint', duration: '15 min', minutes: 15, price: 60 },
    { id: 'face-brow-wax-tint', cat: 'face', group: 'Tinting', name: 'Brow wax or tweeze & tint', duration: '30 min', minutes: 30, price: 140 },

    /* Hands */
    { id: 'hands-buff-paint', cat: 'hands', group: 'Manicures & Gel', name: 'Buff & paint (no gel)', duration: '30 min', minutes: 30, price: 160 },
    { id: 'hands-gel', cat: 'hands', group: 'Manicures & Gel', name: 'Gel polish, hands', duration: '1 hr', minutes: 60, price: 300, from: true },
    { id: 'hands-full-mani', cat: 'hands', group: 'Manicures & Gel', name: 'Full mani (no paint)', duration: '45 min', minutes: 45, price: 210, from: true },
    { id: 'hands-full-mani-gel', cat: 'hands', group: 'Manicures & Gel', name: 'Full mani with gel polish', duration: '1 hr 15 min', minutes: 75, price: 360 },

    /* Nail enhancements */
    { id: 'enhance-overlay', cat: 'enhance', group: 'Overlays, Tips & Fills', name: 'Overlay with gel polish', duration: '2 hr', minutes: 120, price: 340, from: true },
    { id: 'enhance-tips-poly', cat: 'enhance', group: 'Overlays, Tips & Fills', name: 'Tips with polygel or acrylic & gel polish', duration: '2 hr', minutes: 120, price: 360, from: true },
    { id: 'enhance-soft-gel', cat: 'enhance', group: 'Overlays, Tips & Fills', name: 'Soft gel tips', duration: '1 hr 15–1 hr 30', minutes: 85, price: 340, from: true },
    { id: 'enhance-fills', cat: 'enhance', group: 'Overlays, Tips & Fills', name: 'Fills, polygel or acrylic with gel', duration: '1 hr 30–1 hr 45', minutes: 100, price: 330, from: true },

    /* Feet */
    { id: 'feet-buff-paint', cat: 'feet', group: 'Pedicures', name: 'Buff & paint', duration: '30 min', minutes: 30, price: 170 },
    { id: 'feet-gel', cat: 'feet', group: 'Pedicures', name: 'Gel polish, feet', duration: '45 min', minutes: 45, price: 200 },
    { id: 'feet-full-pedi', cat: 'feet', group: 'Pedicures', name: 'Full pedi (no paint)', duration: '45 min', minutes: 45, price: 290 },
    { id: 'feet-full-pedi-polish', cat: 'feet', group: 'Pedicures', name: 'Full pedi with nail polish', duration: '1 hr 15 min', minutes: 75, price: 320 },
    { id: 'feet-full-pedi-gel', cat: 'feet', group: 'Pedicures', name: 'Full pedi with gel polish', duration: '1 hr 30 min', minutes: 90, price: 390 },
    { id: 'feet-full-pedi-paraffin', cat: 'feet', group: 'Pedicures', name: 'Full pedi, gel polish & paraffin wax', duration: '1 hr 30 min', minutes: 90, price: 450 },
    { id: 'feet-pedi-peel', cat: 'feet', group: 'Pedi Peel', name: 'Pedi peel (no paint)', duration: '1 hr', minutes: 60, price: 350 },
    { id: 'feet-pedi-peel-polish', cat: 'feet', group: 'Pedi Peel', name: 'Pedi peel with nail polish', duration: '1 hr 30 min', minutes: 90, price: 400 },
    { id: 'feet-pedi-peel-gel', cat: 'feet', group: 'Pedi Peel', name: 'Pedi peel with gel polish', duration: '1 hr 45 min', minutes: 105, price: 450 },

    /* Massage */
    { id: 'massage-back-30', cat: 'massage', group: 'Massages', name: 'Back & neck (30 min)', duration: '30 min', minutes: 30, price: 300 },
    { id: 'massage-back-45', cat: 'massage', group: 'Massages', name: 'Back & neck (45 min)', duration: '45 min', minutes: 45, price: 350 },
    { id: 'massage-swedish', cat: 'massage', group: 'Massages', name: 'Swedish full body', duration: '1 hr', minutes: 60, price: 380 },
    { id: 'massage-aroma', cat: 'massage', group: 'Massages', name: 'Aromatherapy full body', duration: '1 hr', minutes: 60, price: 400 },
    { id: 'massage-foot', cat: 'massage', group: 'Massages', name: 'Foot massage', duration: '30 min', minutes: 30, price: 170 },

    /* Waxing */
    { id: 'wax-brow', cat: 'waxing', group: 'Face Waxing', name: 'Brow wax', duration: '15 min', minutes: 15, price: 110 },
    { id: 'wax-lip-chin', cat: 'waxing', group: 'Face Waxing', name: 'Lip or chin', duration: '15 min', minutes: 15, price: 100 },
    { id: 'wax-brow-lip', cat: 'waxing', group: 'Face Waxing', name: 'Brow & lip', duration: '30 min', minutes: 30, price: 160 },
    { id: 'wax-brow-lip-chin', cat: 'waxing', group: 'Face Waxing', name: 'Brow, lip & chin', duration: '30 min', minutes: 30, price: 220 },
    { id: 'wax-nose', cat: 'waxing', group: 'Face Waxing', name: 'Nose', duration: '15 min', minutes: 15, price: 90 },
    { id: 'wax-full-face', cat: 'waxing', group: 'Face Waxing', name: 'Full face', duration: '30 min', minutes: 30, price: 270 },
    { id: 'wax-underarm', cat: 'waxing', group: 'Body Waxing', name: 'Underarm', duration: '15 min', minutes: 15, price: 130 },
    { id: 'wax-stomach', cat: 'waxing', group: 'Body Waxing', name: 'Stomach', duration: '15 min', minutes: 15, price: 130 },
    { id: 'wax-back', cat: 'waxing', group: 'Body Waxing', name: 'Back (ladies)', duration: '30 min', minutes: 30, price: 200 },
    { id: 'wax-bikini', cat: 'waxing', group: 'Body Waxing', name: 'Bikini', duration: '15 min', minutes: 15, price: 200 },
    { id: 'wax-brazilian', cat: 'waxing', group: 'Body Waxing', name: 'Brazilian', duration: '30 min', minutes: 30, price: 250 },
    { id: 'wax-hollywood', cat: 'waxing', group: 'Body Waxing', name: 'Hollywood', duration: '30 min', minutes: 30, price: 290 },

    /* Soak-offs */
    { id: 'soak-gel-hands', cat: 'soak', group: 'Soak-offs', name: 'Gel soak-off, hands', duration: '15 min', minutes: 15, price: 70 },
    { id: 'soak-gel-feet', cat: 'soak', group: 'Soak-offs', name: 'Gel soak-off, feet', duration: '15 min', minutes: 15, price: 70 },
    { id: 'soak-acrylic', cat: 'soak', group: 'Soak-offs', name: 'Acrylic or polygel soak-off', duration: '30 min', minutes: 30, price: 90 },
    { id: 'soak-only', cat: 'soak', group: 'Soak-offs', name: 'Soak-off only', duration: '45 min', minutes: 45, price: 120 },
    { id: 'soak-buff-shine', cat: 'soak', group: 'Soak-offs', name: 'Soak-off, buff & shine', duration: '40 min', minutes: 40, price: 140 },
    { id: 'soak-buff-paint', cat: 'soak', group: 'Soak-offs', name: 'Soak-off, buff & paint', duration: '45 min', minutes: 45, price: 170 },

    /* Gents, teens & kids */
    { id: 'fam-gents-mani', cat: 'family', group: 'Gents', name: 'Gents mani', duration: '45 min', minutes: 45, price: 200 },
    { id: 'fam-gents-pedi', cat: 'family', group: 'Gents', name: 'Gents pedi', duration: '1 hr', minutes: 60, price: 290 },
    { id: 'fam-gents-mani-gel', cat: 'family', group: 'Gents', name: 'Gents mani with gel', duration: '1 hr 10 min', minutes: 70, price: 280 },
    { id: 'fam-teens-hands', cat: 'family', group: 'Teens', name: 'Teens gel polish, hands', duration: '1 hr', minutes: 60, price: 290 },
    { id: 'fam-teens-feet', cat: 'family', group: 'Teens', name: 'Teens gel polish, feet', duration: '30 min', minutes: 30, price: 190 },
    { id: 'fam-kids-mani', cat: 'family', group: 'Kiddies', name: 'Kiddies mini mani', duration: '30 min', minutes: 30, price: 130 },
    { id: 'fam-kids-pedi', cat: 'family', group: 'Kiddies', name: 'Kiddies mini pedi', duration: '45 min', minutes: 45, price: 160 },
    { id: 'fam-kids-gel-hands', cat: 'family', group: 'Kiddies', name: 'Kiddies gel polish, hands', duration: '45 min', minutes: 45, price: 270 },
    { id: 'fam-kids-gel-feet', cat: 'family', group: 'Kiddies', name: 'Kiddies gel polish, feet', duration: '30 min', minutes: 30, price: 170 },

    /* Add-ons */
    { id: 'extra-diamante', cat: 'extras', group: 'Little Extras', name: 'Diamanté, per nail', duration: '5 min', minutes: 5, price: 5 },
    { id: 'extra-nail-art', cat: 'extras', group: 'Little Extras', name: 'Nail art', duration: '5 min', minutes: 5, price: 10 },
    { id: 'extra-repair', cat: 'extras', group: 'Little Extras', name: 'Nail repair', duration: '15 min', minutes: 15, price: 45 },
    { id: 'extra-paraffin', cat: 'extras', group: 'Little Extras', name: 'Paraffin dip', duration: '15 min', minutes: 15, price: 120 },
    { id: 'extra-reglaze', cat: 'extras', group: 'Little Extras', name: 'Reglaze', duration: '15 min', minutes: 15, price: 100 }
  ];

  var ritualHighlights = {
    face: ['face-initiation-peel', 'face-rapid-rejuv', 'face-power-peel', 'face-back-cleanse'],
    massage: ['massage-swedish', 'massage-aroma', 'massage-back-45', 'massage-foot'],
    nails: ['hands-gel', 'enhance-overlay', 'feet-full-pedi-gel', 'feet-pedi-peel-gel']
  };

  var shades = [
    { id: 'nude-silk', name: 'Nude Silk', hex: '#D9A48F', hi: '#EAC2B2', lo: '#AF7865', note: 'Warm sheer camel-nude', recId: 'hands-gel' },
    { id: 'blush-petal', name: 'Blush Petal', hex: '#E6A7AA', hi: '#F5C9CB', lo: '#BA797D', note: 'Soft sunlit rosewater pink', recId: 'hands-gel' },
    { id: 'champagne', name: 'Champagne', hex: '#D6BE8E', hi: '#EEDBB4', lo: '#A68D5B', note: 'Luminous pale gold satin', recId: 'hands-full-mani-gel' },
    { id: 'mocha-glaze', name: 'Mocha Glaze', hex: '#8F6450', hi: '#B0846F', lo: '#623E2D', note: 'Rich toasted espresso cocoa', recId: 'enhance-overlay' },
    { id: 'coral', name: 'Terracotta', hex: '#D96B59', hi: '#EE8F7F', lo: '#A74435', note: 'Sun-baked Joburg coral', recId: 'hands-gel' },
    { id: 'berry', name: 'Berry Velvet', hex: '#8B2E4E', hi: '#B04D6F', lo: '#5C1830', note: 'Plush crushed mulberry', recId: 'hands-full-mani-gel' },
    { id: 'oxblood', name: 'Oxblood Noir', hex: '#54141F', hi: '#7B2836', lo: '#2E070D', note: 'Deep cabernet couture', recId: 'enhance-overlay' },
    { id: 'midnight', name: 'Midnight Ink', hex: '#1E2744', hi: '#39466E', lo: '#0D1224', note: 'Velvet indigo evening tone', recId: 'enhance-tips-poly' },
    { id: 'sage', name: 'Sage Mist', hex: '#8E9E8B', hi: '#B0BFA9', lo: '#647361', note: 'Tranquil botanical eucalyptus', recId: 'hands-gel' },
    { id: 'french', name: 'Classic French', hex: '#EBCBC0', hi: '#F7DFD6', lo: '#C79F92', note: 'Sheer blush base with crisp ivory tip', french: true, recId: 'enhance-overlay' }
  ];

  var conciergeMatrix = {
    'short:glow': { title: 'The Express Radiance', note: 'Brighten skin and frame your eyes in under an hour.', ids: ['face-initiation-peel', 'face-brow-tint'] },
    'short:calm': { title: 'The Tension Release', note: 'Targeted shoulder, back and neck decompression.', ids: ['massage-back-45'] },
    'short:nails': { title: 'The Crisp Refresh', note: 'Fresh gel colour on feet or classic buff & paint.', ids: ['feet-gel'] },
    'short:reset': { title: 'The Midday Pause', note: 'A soothing foot massage paired with brow definition.', ids: ['massage-foot', 'face-brow-wax-tint'] },

    'hour:glow': { title: 'The Clinical Glow', note: 'Our signature resurfacing rejuvenation treatment.', ids: ['face-rapid-rejuv'] },
    'hour:calm': { title: 'The Sanctuary Hour', note: 'Full-body aromatherapy to leave the week behind.', ids: ['massage-aroma'] },
    'hour:nails': { title: 'The Signature Mani', note: 'Full manicure with meticulous long-wear gel polish.', ids: ['hands-full-mani-gel'] },
    'hour:reset': { title: 'The Back & Brow Reset', note: 'Deep upper-body release with precision brow tinting.', ids: ['massage-back-45', 'face-brow-wax-tint'] },

    'indulge:glow': { title: 'The Double Whammy Ritual', note: 'Our highest-impact skin renewal plus lash & brow finish.', ids: ['face-double-whammy', 'face-brow-wax-tint'] },
    'indulge:calm': { title: 'The Deep Unwind', note: 'Full aromatherapy massage followed by a paraffin-soft pedicure.', ids: ['massage-aroma', 'feet-full-pedi-paraffin'] },
    'indulge:nails': { title: 'The Hands & Feet Atelier', note: 'Structured gel overlay paired with our restorative pedi peel.', ids: ['enhance-overlay', 'feet-pedi-peel-gel'] },
    'indulge:reset': { title: 'The Complete Escape', note: 'Swedish full-body calm, initiation peel, and glossy gel hands.', ids: ['massage-swedish', 'face-initiation-peel', 'hands-gel'] }
  };

  var byId = {};
  treatments.forEach(function (t) { byId[t.id] = t; });

  return {
    FRESHA_URL: FRESHA_URL,
    WHATSAPP_NUM: WHATSAPP_NUM,
    categories: categories,
    treatments: treatments,
    byId: byId,
    ritualHighlights: ritualHighlights,
    shades: shades,
    conciergeMatrix: conciergeMatrix
  };
})();
