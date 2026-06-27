/**
 * PatternPolice — Dark Pattern Detection Rules Database
 * 30+ specific patterns across 8 categories
 * All detection is LOCAL — no API calls needed
 */

const DARK_PATTERNS = {
  categories: {
    FAKE_URGENCY: {
      id: 'fake_urgency',
      name: 'Fake Urgency',
      icon: '⏰',
      color: '#ff4444',
      description: 'Creates artificial time pressure to force hasty decisions'
    },
    CONFIRM_SHAMING: {
      id: 'confirm_shaming',
      name: 'Confirm-shaming',
      icon: '😢',
      color: '#ff6b35',
      description: 'Uses guilt or shame to manipulate your choices'
    },
    HIDDEN_COSTS: {
      id: 'hidden_costs',
      name: 'Hidden Costs',
      icon: '💸',
      color: '#ff8c00',
      description: 'Conceals additional fees until late in the process'
    },
    FORCED_CONTINUITY: {
      id: 'forced_continuity',
      name: 'Forced Continuity',
      icon: '🔄',
      color: '#e91e63',
      description: 'Makes it hard to cancel subscriptions or recurring charges'
    },
    MISDIRECTION: {
      id: 'misdirection',
      name: 'Misdirection',
      icon: '🎯',
      color: '#9c27b0',
      description: 'Draws attention away from important information or choices'
    },
    TRICK_QUESTIONS: {
      id: 'trick_questions',
      name: 'Trick Questions',
      icon: '❓',
      color: '#673ab7',
      description: 'Uses confusing language to trick you into unintended choices'
    },
    SNEAK_INTO_BASKET: {
      id: 'sneak_into_basket',
      name: 'Sneak into Basket',
      icon: '🛒',
      color: '#f44336',
      description: 'Adds items to your cart without explicit consent'
    },
    ROACH_MOTEL: {
      id: 'roach_motel',
      name: 'Roach Motel',
      icon: '🪤',
      color: '#795548',
      description: 'Easy to sign up, extremely hard to cancel or leave'
    }
  },

  rules: [
    // ========== FAKE URGENCY (Rules 1-7) ==========
    {
      id: 'urgency_low_stock',
      category: 'fake_urgency',
      severity: 7,
      name: 'Fake Low Stock Warning',
      description: 'Shows artificially low stock numbers to pressure you into buying immediately. These numbers are often fabricated or misleading.',
      textPatterns: [
        /only\s+\d+\s+(left|remaining|available|in stock)/i,
        /\d+\s+(people|others?)\s+(are\s+)?(looking|viewing|watching)/i,
        /limited\s+(stock|supply|quantity|availability)/i,
        /almost\s+(sold\s+out|gone|out of stock)/i,
        /selling\s+fast/i,
        /hurry[,!]?\s*(only|just)?\s*\d+/i,
        /\d+\s+left\s+at\s+this\s+price/i
      ],
      selectors: []
    },
    {
      id: 'urgency_countdown',
      category: 'fake_urgency',
      severity: 8,
      name: 'Pressure Countdown Timer',
      description: 'Uses a countdown timer to create false urgency. The deal often resets or the timer is fabricated.',
      textPatterns: [
        /offer\s+(ends|expires)\s+in/i,
        /deal\s+(ends|expires)\s+in/i,
        /sale\s+ends?\s+in/i,
        /time\s+(left|remaining)/i,
        /\d+:\d+:\d+/,
        /\d+h\s*\d+m\s*\d+s/i,
        /hours?\s+\d+\s*min/i
      ],
      selectors: [
        '[class*="countdown"]',
        '[class*="timer"]',
        '[id*="countdown"]',
        '[id*="timer"]',
        '[data-countdown]'
      ]
    },
    {
      id: 'urgency_limited_time',
      category: 'fake_urgency',
      severity: 6,
      name: 'Limited Time Pressure',
      description: 'Claims an offer is time-limited to pressure quick decisions without full consideration.',
      textPatterns: [
        /limited\s+time\s+(offer|deal|only)/i,
        /today\s+only/i,
        /expires?\s+(today|tonight|soon|tomorrow)/i,
        /last\s+chance/i,
        /don'?t\s+miss\s+(out|this)/i,
        /act\s+(now|fast|quickly)/i,
        /while\s+(supplies|stocks?)\s+last/i,
        /ending\s+soon/i
      ],
      selectors: []
    },
    {
      id: 'urgency_social_proof_pressure',
      category: 'fake_urgency',
      severity: 5,
      name: 'Fake Social Proof Pressure',
      description: 'Shows fake notifications about other people buying to create FOMO (Fear Of Missing Out).',
      textPatterns: [
        /\d+\s+people\s+(bought|purchased|ordered)\s+this/i,
        /someone\s+(just\s+)?(bought|purchased|ordered)/i,
        /\d+\s+sold\s+in\s+(the\s+)?last\s+\d+/i,
        /trending\s+now/i,
        /popular\s+right\s+now/i,
        /in\s+high\s+demand/i,
        /\d+\s+(people\s+)?(have\s+)?this\s+in\s+their\s+cart/i
      ],
      selectors: [
        '[class*="social-proof"]',
        '[class*="fomo"]',
        '[class*="notification-popup"]',
        '[class*="recent-purchase"]'
      ]
    },
    {
      id: 'urgency_flash_sale',
      category: 'fake_urgency',
      severity: 6,
      name: 'Perpetual Flash Sale',
      description: 'Flash sales that never actually end, creating false urgency repeatedly.',
      textPatterns: [
        /flash\s+sale/i,
        /lightning\s+deal/i,
        /doorbuster/i,
        /mega\s+sale\s+ends/i,
        /clearance\s+event\s+ending/i
      ],
      selectors: [
        '[class*="flash-sale"]',
        '[class*="lightning-deal"]'
      ]
    },
    {
      id: 'urgency_booking_pressure',
      category: 'fake_urgency',
      severity: 7,
      name: 'Booking Pressure',
      description: 'Travel sites showing false scarcity to pressure bookings.',
      textPatterns: [
        /\d+\s+(other\s+)?(people|travelers?|guests?)\s+(are\s+)?(looking|viewing)/i,
        /booked\s+\d+\s+times?\s+(today|this\s+week|recently)/i,
        /last\s+(room|seat|booking)\s+available/i,
        /in\s+high\s+demand/i,
        /your\s+dates?\s+(are?\s+)?popular/i
      ],
      selectors: []
    },
    {
      id: 'urgency_cart_expiry',
      category: 'fake_urgency',
      severity: 7,
      name: 'Cart Expiry Warning',
      description: 'Claims your cart items will expire or be released if you don\'t buy immediately.',
      textPatterns: [
        /cart\s+(will\s+)?(expire|timeout|reset)/i,
        /items?\s+(reserved|held)\s+for\s+\d+/i,
        /complete\s+(your\s+)?(order|purchase)\s+(within|before)/i,
        /reservation\s+(expires|ends)\s+in/i
      ],
      selectors: []
    },

    // ========== CONFIRM-SHAMING (Rules 8-12) ==========
    {
      id: 'shame_decline_text',
      category: 'confirm_shaming',
      severity: 8,
      name: 'Guilt-Trip Decline Button',
      description: 'The decline option uses shaming language to make you feel bad about saying no.',
      textPatterns: [
        /no\s*,?\s*(thanks?|i)\s*(don'?t|do not)\s*(want|like|need|care)/i,
        /i\s*(don'?t|do not)\s*(want|like|need)\s*(to\s+)?(save|be|get|improve)/i,
        /no\s*,?\s*i('?d)?\s*(rather|prefer)\s*(pay|stay|remain|keep)\s*(full|more)/i,
        /i('?ll)?\s*(pass|skip)\s*on\s*(saving|improving|getting)/i,
        /i\s*hate\s*(saving|money|deals|discounts)/i,
        /no\s*,?\s*i\s*(enjoy|like)\s*(paying|spending)\s*(full|more|extra)/i,
        /continue\s*without\s*(saving|protection|benefits)/i
      ],
      selectors: [
        'a[class*="decline"]',
        'button[class*="decline"]',
        '[class*="no-thanks"]',
        '[class*="dismiss"]'
      ]
    },
    {
      id: 'shame_negative_option',
      category: 'confirm_shaming',
      severity: 7,
      name: 'Negative Self-Talk Option',
      description: 'Forces you to say something negative about yourself to decline an offer.',
      textPatterns: [
        /i('?m|\s+am)\s*(not\s+)?(interested\s+in|ready\s+for)\s*(success|growth|improvement)/i,
        /i\s*don'?t\s*(care|value)\s*(about|my)/i,
        /no\s*,?\s*my\s*(business|life|health|website)\s*is\s*(fine|perfect|good enough)/i,
        /i\s*don'?t\s*need\s*(more|better|help)/i
      ],
      selectors: []
    },
    {
      id: 'shame_popup_dismiss',
      category: 'confirm_shaming',
      severity: 6,
      name: 'Shaming Popup Dismiss',
      description: 'Newsletter/offer popup uses emotional manipulation in the close/decline option.',
      textPatterns: [
        /no\s*,?\s*i('?ll| will)?\s*(just\s+)?miss\s*out/i,
        /i\s*don'?t\s*(want|need)\s*(free|better|more)/i,
        /i('?m|\s+am)\s*not\s*smart\s*enough/i,
        /continue\s*being\s*(average|basic|uninformed)/i
      ],
      selectors: [
        '[class*="popup"] [class*="close"]',
        '[class*="modal"] [class*="dismiss"]',
        '[class*="overlay"] [class*="decline"]'
      ]
    },
    {
      id: 'shame_size_asymmetry',
      category: 'confirm_shaming',
      severity: 6,
      name: 'Button Size Manipulation',
      description: 'The "accept" button is much larger/more prominent than the decline option, which is often just a small text link.',
      textPatterns: [],
      selectors: [],
      heuristic: 'button_size_asymmetry'
    },
    {
      id: 'shame_color_manipulation',
      category: 'confirm_shaming',
      severity: 5,
      name: 'Color-Based Guilt',
      description: 'Accept button is bright/inviting while decline is grey/muted, subconsciously steering your choice.',
      textPatterns: [],
      selectors: [],
      heuristic: 'button_color_asymmetry'
    },

    // ========== HIDDEN COSTS (Rules 13-17) ==========
    {
      id: 'hidden_service_fee',
      category: 'hidden_costs',
      severity: 8,
      name: 'Hidden Service Fee',
      description: 'Additional fees revealed only at checkout that weren\'t disclosed upfront.',
      textPatterns: [
        /service\s+fee/i,
        /processing\s+fee/i,
        /convenience\s+fee/i,
        /handling\s+(fee|charge)/i,
        /booking\s+fee/i,
        /platform\s+fee/i,
        /facility\s+fee/i,
        /resort\s+fee/i
      ],
      selectors: [
        '[class*="checkout"] [class*="fee"]',
        '[class*="order-summary"] [class*="fee"]',
        '[class*="cart"] [class*="fee"]'
      ]
    },
    {
      id: 'hidden_price_drip',
      category: 'hidden_costs',
      severity: 7,
      name: 'Price Drip Pricing',
      description: 'Price gradually increases as fees are added throughout the checkout process.',
      textPatterns: [
        /additional\s+(charges?|fees?|costs?)\s+(may\s+)?apply/i,
        /plus\s+(tax|shipping|fees?)/i,
        /exclud(es?|ing)\s+(tax|shipping|fees?)/i,
        /starting\s+(at|from)\s+\$/i,
        /prices?\s+(do\s+)?not\s+include/i
      ],
      selectors: []
    },
    {
      id: 'hidden_auto_tip',
      category: 'hidden_costs',
      severity: 7,
      name: 'Pre-Selected Tip/Donation',
      description: 'A tip, donation, or add-on is pre-selected for you, increasing the total.',
      textPatterns: [
        /tip\s*(included|added|suggested)/i,
        /suggested\s+tip/i,
        /round\s+up\s+(for|to)/i,
        /donate\s+\$?\d/i,
        /charitable\s+contribution/i
      ],
      selectors: [
        '[class*="tip"] input[checked]',
        '[class*="donation"] input[checked]',
        '[class*="round-up"] input[checked]'
      ]
    },
    {
      id: 'hidden_insurance',
      category: 'hidden_costs',
      severity: 8,
      name: 'Auto-Added Insurance/Protection',
      description: 'Insurance or protection plans automatically added to your order.',
      textPatterns: [
        /protection\s+plan\s*(added|included)/i,
        /shipping\s+(insurance|protection)/i,
        /product\s+protection/i,
        /extended\s+warranty\s*(added|included)/i,
        /damage\s+protection/i
      ],
      selectors: [
        '[class*="protection"] input[checked]',
        '[class*="warranty"] input[checked]',
        '[class*="insurance"] input[checked]'
      ]
    },
    {
      id: 'hidden_subscription_price',
      category: 'hidden_costs',
      severity: 9,
      name: 'Hidden Subscription Price',
      description: 'Shows a low introductory price prominently while hiding the real recurring cost.',
      textPatterns: [
        /then\s+\$[\d.]+\s*\/\s*(mo|month|yr|year)/i,
        /after\s+(trial|free\s+period)[\s,]+\$[\d.]+/i,
        /renews?\s+at\s+\$[\d.]+/i,
        /regular\s+price\s+\$[\d.]+/i,
        /introductory\s+(price|rate|offer)/i
      ],
      selectors: []
    },

    // ========== FORCED CONTINUITY (Rules 18-21) ==========
    {
      id: 'forced_free_trial_trap',
      category: 'forced_continuity',
      severity: 9,
      name: 'Free Trial Credit Card Trap',
      description: 'Requires credit card for a "free" trial, then auto-charges when it ends.',
      textPatterns: [
        /free\s+trial.{0,30}credit\s+card/i,
        /enter\s+(your\s+)?(card|payment).{0,20}free/i,
        /start\s+(your\s+)?free\s+trial/i,
        /no\s+charge.{0,20}cancel\s+(any\s?time|before)/i,
        /you\s+won'?t\s+be\s+charged.{0,20}cancel/i
      ],
      selectors: []
    },
    {
      id: 'forced_auto_renewal',
      category: 'forced_continuity',
      severity: 7,
      name: 'Hidden Auto-Renewal',
      description: 'Subscription automatically renews without clear notice or easy cancellation.',
      textPatterns: [
        /auto(matically)?[\s-]?renew/i,
        /recurring\s+(charge|payment|billing)/i,
        /will\s+(be\s+)?(auto|automatically)\s*(charged|billed|renewed)/i,
        /continuous\s+(service|subscription|membership)/i,
        /subscription\s+will\s+continue/i
      ],
      selectors: []
    },
    {
      id: 'forced_cancel_difficulty',
      category: 'forced_continuity',
      severity: 8,
      name: 'Difficult Cancellation',
      description: 'Cancellation process is deliberately made complicated or hidden.',
      textPatterns: [
        /call\s+(us\s+)?to\s+cancel/i,
        /contact\s+(support|us)\s+to\s+cancel/i,
        /cancel(lation)?\s+request/i,
        /written\s+notice.{0,20}cancel/i,
        /\d+\s+days?\s+(notice|before).{0,20}cancel/i
      ],
      selectors: []
    },
    {
      id: 'forced_annual_lock',
      category: 'forced_continuity',
      severity: 6,
      name: 'Annual Lock-in Pressure',
      description: 'Strongly pushes annual plans to lock you in, making monthly options less visible.',
      textPatterns: [
        /save\s+\d+%\s+(with\s+)?(annual|yearly)/i,
        /best\s+value.{0,20}(annual|year)/i,
        /most\s+popular.{0,20}(annual|year)/i,
        /recommended.{0,20}(annual|year)/i
      ],
      selectors: [
        '[class*="pricing"] [class*="recommended"]',
        '[class*="pricing"] [class*="popular"]',
        '[class*="plan"] [class*="best-value"]'
      ]
    },

    // ========== MISDIRECTION (Rules 22-26) ==========
    {
      id: 'misdirect_prechecked',
      category: 'misdirection',
      severity: 8,
      name: 'Pre-checked Consent Box',
      description: 'Consent checkboxes are pre-checked, opting you in without explicit action.',
      textPatterns: [
        /sign\s+me\s+up\s+(for|to)\s+(email|newsletter|offers|marketing)/i,
        /i\s+(agree|consent)\s+to\s+receive/i,
        /send\s+me\s+(special\s+)?offers/i,
        /keep\s+me\s+(updated|informed)/i,
        /yes[,!]?\s*(send|sign|i\s+want)/i
      ],
      selectors: [
        'input[type="checkbox"][checked]:not([name*="terms"])',
        'input[type="checkbox"][checked][name*="newsletter"]',
        'input[type="checkbox"][checked][name*="marketing"]',
        'input[type="checkbox"][checked][name*="subscribe"]',
        'input[type="checkbox"][checked][name*="optin"]',
        'input[type="checkbox"][checked][name*="opt-in"]',
        'input[type="checkbox"][checked][name*="consent"]'
      ]
    },
    {
      id: 'misdirect_visual_hierarchy',
      category: 'misdirection',
      severity: 6,
      name: 'Manipulative Visual Hierarchy',
      description: 'Important opt-out options are visually suppressed while opt-in is prominent.',
      textPatterns: [],
      selectors: [],
      heuristic: 'visual_hierarchy_manipulation'
    },
    {
      id: 'misdirect_privacy_wall',
      category: 'misdirection',
      severity: 7,
      name: 'Cookie Wall Misdirection',
      description: 'Cookie consent banners make "Accept All" prominent while hiding "Reject" or "Manage" options.',
      textPatterns: [
        /accept\s+all\s*(cookies)?/i,
        /i\s+accept\s+all/i,
        /agree\s+(&|and)\s+continue/i
      ],
      selectors: [
        '[class*="cookie"] [class*="accept"]',
        '[class*="consent"] [class*="accept-all"]',
        '[id*="cookie"] button[class*="primary"]',
        '[class*="gdpr"] [class*="accept"]'
      ]
    },
    {
      id: 'misdirect_disabled_unsubscribe',
      category: 'misdirection',
      severity: 8,
      name: 'Hidden/Tiny Unsubscribe',
      description: 'Unsubscribe links made nearly invisible through tiny text or low contrast.',
      textPatterns: [],
      selectors: [
        'a[href*="unsubscribe"]',
        '[class*="unsubscribe"]'
      ],
      heuristic: 'tiny_unsubscribe'
    },
    {
      id: 'misdirect_confusing_layout',
      category: 'misdirection',
      severity: 5,
      name: 'Confusing Opt-Out Layout',
      description: 'The layout is designed to confuse you about which option you\'re actually selecting.',
      textPatterns: [
        /click\s+here\s+if\s+you\s+do\s+not/i,
        /uncheck\s+(this\s+)?box\s+if/i,
        /leave\s+(this\s+)?(un)?checked/i
      ],
      selectors: []
    },

    // ========== TRICK QUESTIONS (Rules 27-30) ==========
    {
      id: 'trick_double_negative',
      category: 'trick_questions',
      severity: 8,
      name: 'Double Negative Confusion',
      description: 'Uses double negatives to confuse you about what you\'re agreeing or disagreeing to.',
      textPatterns: [
        /do\s+not\s+un(check|subscribe|select)/i,
        /don'?t\s+not\s/i,
        /not\s+opt[\s-]?out/i,
        /un(check|select)\s+(to\s+)?(not\s+)?(receive|opt|subscribe)/i,
        /check.{0,20}not.{0,20}(receive|send|share)/i,
        /i\s+do\s+not\s+want\s+to\s+not/i
      ],
      selectors: []
    },
    {
      id: 'trick_confusing_consent',
      category: 'trick_questions',
      severity: 7,
      name: 'Confusing Consent Language',
      description: 'Consent options use deliberately confusing language to trick you into opting in.',
      textPatterns: [
        /by\s+(not\s+)?checking\s+this\s+box,?\s+you\s+(agree|consent)/i,
        /unless\s+you\s+(check|uncheck|opt)/i,
        /check\s+this\s+box\s+to\s+opt\s+out\s+of\s+not/i,
        /i\s+would\s+(not\s+)?prefer\s+not\s+to/i
      ],
      selectors: []
    },
    {
      id: 'trick_misleading_label',
      category: 'trick_questions',
      severity: 6,
      name: 'Misleading Toggle Labels',
      description: 'Toggle switches or options have labels that don\'t clearly indicate their function.',
      textPatterns: [
        /personali[zs]ed\s+(experience|content|ads)/i,
        /enhance(d)?\s+(your\s+)?experience/i,
        /improve\s+(our|the)\s+service/i
      ],
      selectors: []
    },
    {
      id: 'trick_required_optional',
      category: 'trick_questions',
      severity: 7,
      name: 'False Required Fields',
      description: 'Optional information fields are marked or designed to appear mandatory.',
      textPatterns: [
        /phone.{0,10}(required|\*)/i,
        /date\s+of\s+birth.{0,10}(required|\*)/i
      ],
      selectors: [
        'input[name*="phone"][required]:not([type="tel"])',
        'input[name*="birthday"][required]',
        'input[name*="company"][required]'
      ]
    },

    // ========== SNEAK INTO BASKET (Rules 31-34) ==========
    {
      id: 'sneak_addon',
      category: 'sneak_into_basket',
      severity: 9,
      name: 'Auto-Added Product',
      description: 'Additional products or services silently added to your cart without your explicit consent.',
      textPatterns: [
        /added\s+to\s+(your\s+)?(cart|basket|bag)/i,
        /included\s+in\s+(your\s+)?(order|cart|basket)/i,
        /we('ve)?\s+(also\s+)?added/i,
        /complementary\s+(item|product|service)\s+added/i,
        /you\s+(might\s+)?(also\s+)?(need|want).{0,30}added/i
      ],
      selectors: [
        '[class*="cart"] [class*="addon"]',
        '[class*="cart"] [class*="upsell"]',
        '[class*="basket"] [class*="added"]'
      ]
    },
    {
      id: 'sneak_prechecked_addon',
      category: 'sneak_into_basket',
      severity: 9,
      name: 'Pre-Selected Add-On',
      description: 'Extra products or services are pre-selected during checkout.',
      textPatterns: [
        /add\s+(gift\s+)?wrap/i,
        /add\s+(express|priority)\s+shipping/i,
        /include\s+(protection|warranty|insurance)/i
      ],
      selectors: [
        '[class*="addon"] input[checked]',
        '[class*="upsell"] input[checked]',
        '[class*="cross-sell"] input[checked]',
        '[class*="add-on"] input[type="checkbox"][checked]'
      ]
    },
    {
      id: 'sneak_magazine_subscription',
      category: 'sneak_into_basket',
      severity: 8,
      name: 'Sneaked Subscription',
      description: 'A subscription or recurring service is silently included with a one-time purchase.',
      textPatterns: [
        /free\s+(trial\s+)?(subscription|membership)\s+(included|added)/i,
        /complimentary\s+\d+[\s-]?(month|week|day)/i,
        /includes?\s+\d+[\s-]?(month|week|day)\s+(free\s+)?trial/i
      ],
      selectors: []
    },
    {
      id: 'sneak_charity_addon',
      category: 'sneak_into_basket',
      severity: 6,
      name: 'Pre-Selected Charity Donation',
      description: 'A donation to charity is added to your order by default.',
      textPatterns: [
        /donate\s+\$?\d+(\.\d+)?/i,
        /round\s+up\s+(your\s+)?(total|order)/i,
        /contribute\s+\$?\d/i,
        /add\s+\$?\d+(\.\d+)?\s+(to|for)\s+(charity|donation)/i
      ],
      selectors: [
        'input[type="checkbox"][checked][name*="donat"]',
        'input[type="checkbox"][checked][name*="charity"]',
        'input[type="checkbox"][checked][name*="round"]'
      ]
    },

    // ========== ROACH MOTEL (Rules 35-38) ==========
    {
      id: 'roach_hidden_cancel',
      category: 'roach_motel',
      severity: 9,
      name: 'Hidden Cancel Button',
      description: 'The cancel/delete account option is buried deep in settings or made extremely hard to find.',
      textPatterns: [
        /cancel\s+(my\s+)?(account|subscription|membership|plan)/i,
        /delete\s+(my\s+)?account/i,
        /close\s+(my\s+)?account/i,
        /deactivate\s+(my\s+)?account/i
      ],
      selectors: [
        'a[href*="cancel"][style*="color: #999"]',
        'a[href*="cancel"][style*="font-size: 1"]',
        '[class*="cancel"][class*="small"]',
        '[class*="cancel"][class*="muted"]'
      ]
    },
    {
      id: 'roach_save_team',
      category: 'roach_motel',
      severity: 7,
      name: 'Retention Dark Patterns',
      description: 'Multiple guilt-trip screens and offers when trying to cancel, designed to wear you down.',
      textPatterns: [
        /are\s+you\s+sure\s+you\s+want\s+to\s+(cancel|leave)/i,
        /we('d|\s+would)\s+(hate|be sad)\s+to\s+see\s+you\s+(go|leave)/i,
        /before\s+you\s+(go|leave|cancel)/i,
        /what\s+if\s+we\s+(offered?|gave?)/i,
        /you('ll)?\s+lose\s+(access|your\s+data|all)/i,
        /last\s+chance\s+to\s+(keep|save|stay)/i
      ],
      selectors: []
    },
    {
      id: 'roach_multi_step_cancel',
      category: 'roach_motel',
      severity: 8,
      name: 'Multi-Step Cancellation Maze',
      description: 'Cancellation requires navigating through multiple pages of retention offers and confirmations.',
      textPatterns: [
        /step\s+\d+\s+of\s+\d+.{0,20}cancel/i,
        /reason\s+for\s+(leaving|cancell?ing)/i,
        /help\s+us\s+(understand|improve).{0,20}(leaving|cancel)/i,
        /survey.{0,20}cancel/i,
        /tell\s+us\s+why\s+you('re)?\s+(leaving|cancell?ing)/i
      ],
      selectors: []
    },
    {
      id: 'roach_phone_only_cancel',
      category: 'roach_motel',
      severity: 9,
      name: 'Phone-Only Cancellation',
      description: 'Forces you to call a phone number during business hours to cancel, despite signing up online instantly.',
      textPatterns: [
        /call\s+(us\s+)?(at\s+)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\s*(to\s+)?cancel/i,
        /cancell?ation.{0,30}phone/i,
        /must\s+call\s+to\s+cancel/i,
        /only\s+(be\s+)?cancel(led)?\s+(by|via|through)\s+(phone|calling)/i
      ],
      selectors: []
    }
  ]
};

// Severity scoring weights per category
const CATEGORY_WEIGHTS = {
  fake_urgency: 1.0,
  confirm_shaming: 1.2,
  hidden_costs: 1.5,
  forced_continuity: 1.4,
  misdirection: 1.1,
  trick_questions: 1.3,
  sneak_into_basket: 1.5,
  roach_motel: 1.4
};

// Export for use in content script
if (typeof window !== 'undefined') {
  window.DARK_PATTERNS = DARK_PATTERNS;
  window.CATEGORY_WEIGHTS = CATEGORY_WEIGHTS;
}
