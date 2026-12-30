import type {
  CoverageStatus,
  DecisionPriority,
  IAmbiguityRecord,
  ICoverageDecisionRecord,
  ICoverageSummary,
  IRequirementRecord,
} from '../models/analysis.model';

interface DecisionTemplate {
  decisionTitle: string;
  description: string;
  priority: DecisionPriority;
  isRequiredForProject: boolean;
  addressedPattern: RegExp;
  reviewPattern?: RegExp;
  relatedKeywords: string[];
  suggestedClarification: string;
  missingReason: string;
  addressedReason: string;
  reviewReason?: string;
}

const WEBSITE_CHECKLIST: DecisionTemplate[] = [
  {
    decisionTitle: 'Target audience',
    description: 'Define the primary users or customer segments visiting the website.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:target audience|customers?|visitors?|students?|clients?|local buyers?|parents?|patients?|b2b|b2c|demographic|for\s+(?:local|young|small|enterprise)\s+[a-z]+)\b/i,
    relatedKeywords: ['audience', 'customer', 'user'],
    suggestedClarification: 'Who is the primary target audience for this website?',
    missingReason: 'No target audience or primary user segment is specified in the request.',
    addressedReason: 'Target audience context was referenced in the client request.',
  },
  {
    decisionTitle: 'Required pages',
    description: 'Confirm the complete list of pages to be designed and built (e.g., Home, About, Menu, Contact, FAQ).',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:sitemap|all pages|only\s+(?:those|these)\s+pages|home\s+page|about\s+page|faq|pricing\s+page)\b/i,
    reviewPattern: /\b(?:menu\s+page|contact\s+form|landing\s+page|pages?)\b/i,
    relatedKeywords: ['page', 'menu', 'contact', 'home', 'about'],
    suggestedClarification: 'Which exact pages should be included beyond the ones already mentioned?',
    missingReason: 'No required pages list or sitemap is defined in the request.',
    addressedReason: 'Required page structure was explicitly defined in the request.',
    reviewReason: 'Some page items were mentioned (e.g., menu page), but the full list of required pages is not confirmed.',
  },
  {
    decisionTitle: 'Image and photo provision responsibility',
    description: 'Confirm who will supply or license photos, illustrations, and visual media.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:i(?:'ll| will)\s+(?:provide|supply|send|share)\s+(?:the\s+)?(?:photos?|images?|pictures?|media)|we(?:'ll| will)\s+(?:provide|supply|send)\s+(?:the\s+)?(?:photos?|images?)|stock\s+photos?|provide\s+(?:the\s+)?photos?)\b/i,
    relatedKeywords: ['photo', 'image', 'media', 'picture'],
    suggestedClarification: 'In what resolution and format will the photos be delivered, and when?',
    missingReason: 'The request does not clarify who will provide or source photos and imagery.',
    addressedReason: 'Photo/image provision responsibility is explicitly addressed in the client request.',
  },
  {
    decisionTitle: 'Content and copywriting responsibility',
    description: 'Determine who will write and approve the text copy across all pages.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:copywriting|website\s+copy|text\s+content|i(?:'ll| will)\s+(?:write|provide)\s+(?:the\s+)?(?:copy|text|content)|we(?:'ll| will)\s+(?:write|provide)\s+(?:the\s+)?(?:copy|text|content))\b/i,
    relatedKeywords: ['copy', 'copywriting', 'text', 'content'],
    suggestedClarification: 'Will you provide the written copy for each page, or should copywriting be included in scope?',
    missingReason: 'Written content and copywriting ownership is not addressed in the request.',
    addressedReason: 'Content/copywriting responsibility was addressed in the request.',
  },
  {
    decisionTitle: 'Design preferences and branding',
    description: 'Align on visual style, color palette, typography, logo, and reference websites.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:brand\s+guidelines?|style\s+guide|color\s+palette|figma|reference\s+sites?|design\s+system)\b/i,
    reviewPattern: /\b(?:modern|minimal|clean|sleek|luxury|playful|professional|design|branding)\b/i,
    relatedKeywords: ['modern', 'design', 'brand', 'style'],
    suggestedClarification: 'Can you share 2–3 reference websites or brand guidelines showing what style you expect?',
    missingReason: 'No design style preferences or branding assets are mentioned.',
    addressedReason: 'Specific design guidelines or references were provided.',
    reviewReason: 'Design style was described with subjective wording (e.g., "modern") without concrete references or brand guidelines.',
  },
  {
    decisionTitle: 'Responsive and mobile requirements',
    description: 'Confirm supported viewports, mobile layout priorities, and browser targets.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:responsive|mobile[- ]friendly|mobile\s+first|tablet|desktop\s+and\s+mobile|cross[- ]browser)\b/i,
    relatedKeywords: ['responsive', 'mobile', 'tablet'],
    suggestedClarification: 'Are there specific mobile devices or browsers that must be prioritized?',
    missingReason: 'Responsive and mobile compatibility expectations are not explicitly stated.',
    addressedReason: 'Responsive/mobile support was referenced in the request.',
  },
  {
    decisionTitle: 'Domain and hosting responsibility',
    description: 'Clarify who purchases, owns, configures, and maintains the domain name, SSL, and hosting.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:domain|hosting|host\s+it|vercel|netlify|aws|azure|godaddy|namecheap|cloudflare|dns)\b/i,
    relatedKeywords: ['domain', 'hosting', 'ssl', 'dns'],
    suggestedClarification: 'Do you already have a domain and hosting provider, or should we set them up?',
    missingReason: 'Domain registration and hosting ownership are not addressed in the request.',
    addressedReason: 'Domain or hosting setup was mentioned in the request.',
  },
  {
    decisionTitle: 'Contact and communication functionality',
    description: 'Define how visitors reach the business (contact form, email routing, phone, map, or chat).',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:contact\s+form|contact\s+page|live\s+chat|email\s+form|newsletter|inquiry\s+form|whatsapp)\b/i,
    relatedKeywords: ['contact', 'form', 'email', 'chat'],
    suggestedClarification: 'Which email address should receive contact form submissions, and is spam protection needed?',
    missingReason: 'No contact or visitor communication mechanism is specified.',
    addressedReason: 'Contact/communication functionality is explicitly requested.',
  },
  {
    decisionTitle: 'Deadline and delivery expectations',
    description: 'Establish a concrete launch date, milestone dates, or sprint schedule.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:by|before|deadline|due|launch(?:ing)?(?:\s+on)?)\s+(?:[A-Z][a-z]+\s+\d{1,2}|\d{1,2}[/-]\d{1,2}|\d{4}-\d{2}-\d{2}|next\s+(?:week|month)|in\s+\d+\s+(?:days?|weeks?|months?))/i,
    reviewPattern: /\b(?:quickly|soon|asap|fast|urgent|urgently|later)\b/i,
    relatedKeywords: ['quickly', 'deadline', 'timeline', 'launch', 'soon'],
    suggestedClarification: 'What is your target launch date or milestone schedule?',
    missingReason: 'No target launch date or delivery timeline is provided.',
    addressedReason: 'A concrete target timeframe was stated in the request.',
    reviewReason: 'Urgency wording (e.g., "quickly") was used without specifying a concrete launch date.',
  },
  {
    decisionTitle: 'SEO expectations',
    description: 'Determine whether metadata, sitemaps, schema markup, or keyword optimization are in scope.',
    priority: 'Low',
    isRequiredForProject: false,
    addressedPattern: /\b(?:seo|search\s+engine|meta\s+tags?|sitemap\.xml|google\s+ranking|analytics)\b/i,
    relatedKeywords: ['seo', 'search', 'ranking'],
    suggestedClarification: 'Do you require basic on-page SEO setup (titles, meta descriptions, sitemap)?',
    missingReason: 'SEO expectations are not mentioned in the client request.',
    addressedReason: 'SEO requirements were addressed in the request.',
  },
  {
    decisionTitle: 'Accessibility expectations',
    description: 'Confirm target accessibility compliance level (e.g., WCAG AA contrast, keyboard navigation, alt text).',
    priority: 'Low',
    isRequiredForProject: false,
    addressedPattern: /\b(?:accessibility|accessible|wcag|a11y|screen\s+reader|ada\s+compliant)\b/i,
    relatedKeywords: ['accessibility', 'wcag', 'a11y'],
    suggestedClarification: 'Are there specific accessibility standards (such as WCAG 2.1 AA) required?',
    missingReason: 'Accessibility expectations are not specified.',
    addressedReason: 'Accessibility requirements were referenced in the request.',
  },
  {
    decisionTitle: 'Acceptance criteria',
    description: 'Define how project completion and quality will be reviewed and signed off.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:acceptance\s+criteria|definition\s+of\s+done|sign[- ]?off|approval\s+process|success\s+criteria)\b/i,
    relatedKeywords: ['acceptance', 'sign-off', 'criteria'],
    suggestedClarification: 'What criteria must be met for you to consider the website ready for launch?',
    missingReason: 'No completion or sign-off criteria are defined in the request.',
    addressedReason: 'Acceptance criteria were addressed in the request.',
  },
];

const ECOMMERCE_CHECKLIST: DecisionTemplate[] = [
  {
    decisionTitle: 'Product management',
    description: 'Clarify how products, categories, variants, and pricing will be created and edited.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:product\s+management|product\s+catalog|add\s+products|product\s+variants|sku|categories)\b/i,
    relatedKeywords: ['product', 'catalog', 'variant'],
    suggestedClarification: 'How many products/variants will launch initially, and who will manage them?',
    missingReason: 'Product management workflow and catalog structure are not specified.',
    addressedReason: 'Product catalog/management was mentioned in the request.',
  },
  {
    decisionTitle: 'Shopping cart',
    description: 'Confirm cart behavior, quantity edits, coupons, and guest checkout support.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:shopping\s+cart|add\s+to\s+cart|cart\s+page|basket)\b/i,
    relatedKeywords: ['cart', 'basket'],
    suggestedClarification: 'Should the cart support guest checkout, promo codes, and persistent saved items?',
    missingReason: 'Shopping cart functionality is not addressed.',
    addressedReason: 'Shopping cart functionality was referenced in the request.',
  },
  {
    decisionTitle: 'Payment methods',
    description: 'Specify payment gateways, currencies, COD, and tax calculation expectations.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:stripe|paypal|razorpay|credit\s+card|payment\s+gateway|payment\s+methods?|apple\s+pay|google\s+pay|cod|cash\s+on\s+delivery)\b/i,
    reviewPattern: /\b(?:online\s+ordering|payment|checkout)\b/i,
    relatedKeywords: ['payment', 'stripe', 'checkout', 'ordering'],
    suggestedClarification: 'Which payment providers and currencies must be supported?',
    missingReason: 'Payment gateway and accepted payment methods are not specified.',
    addressedReason: 'Specific payment methods were identified in the request.',
    reviewReason: 'Ordering/payment was mentioned generally without specifying gateways or supported methods.',
  },
  {
    decisionTitle: 'Order management',
    description: 'Define order status tracking, invoices, confirmations, and fulfillment workflow.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:order\s+management|order\s+tracking|order\s+status|order\s+history|invoices?)\b/i,
    relatedKeywords: ['order', 'tracking', 'invoice'],
    suggestedClarification: 'What order statuses and notifications are needed from placement to delivery?',
    missingReason: 'Order management workflow is not specified.',
    addressedReason: 'Order management was mentioned in the request.',
  },
  {
    decisionTitle: 'Shipping and delivery',
    description: 'Specify delivery zones, shipping fees, pickup options, and carrier integrations.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:shipping|delivery|pickup|local\s+delivery|courier|fedex|ups|dhl)\b/i,
    relatedKeywords: ['shipping', 'delivery', 'pickup'],
    suggestedClarification: 'Will you offer shipping, local delivery, in-store pickup, or a combination?',
    missingReason: 'Shipping and delivery rules are absent from the request.',
    addressedReason: 'Shipping or delivery details were mentioned.',
  },
  {
    decisionTitle: 'Inventory management',
    description: 'Clarify stock tracking, low-stock alerts, and out-of-stock handling.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:inventory|stock\s+level|out\s+of\s+stock|low\s+stock|sku\s+tracking)\b/i,
    relatedKeywords: ['inventory', 'stock'],
    suggestedClarification: 'Should the system automatically track inventory and block out-of-stock orders?',
    missingReason: 'Inventory tracking expectations are not addressed.',
    addressedReason: 'Inventory tracking was addressed in the request.',
  },
  {
    decisionTitle: 'Customer accounts',
    description: 'Determine whether customers can register, save addresses, and view past orders.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:customer\s+accounts?|user\s+login|guest\s+checkout|registration|profile|order\s+history)\b/i,
    relatedKeywords: ['account', 'login', 'profile'],
    suggestedClarification: 'Do customers need accounts, or is guest checkout sufficient?',
    missingReason: 'Customer account requirements are not specified.',
    addressedReason: 'Customer account expectations were mentioned.',
  },
  {
    decisionTitle: 'Refund and cancellation policies',
    description: 'Define return windows, cancellation cutoffs, and refund handling workflow.',
    priority: 'Medium',
    isRequiredForProject: false,
    addressedPattern: /\b(?:refund|return\s+policy|cancellation|chargeback)\b/i,
    relatedKeywords: ['refund', 'return', 'cancel'],
    suggestedClarification: 'What are the cancellation and refund rules to support in the storefront?',
    missingReason: 'Refund and cancellation policy handling is not defined.',
    addressedReason: 'Refund or cancellation handling was referenced.',
  },
  {
    decisionTitle: 'Admin functionality',
    description: 'Confirm admin dashboard capabilities for products, orders, users, and reporting.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:admin\s+panel|admin\s+dashboard|back\s*office|staff\s+login|manage\s+orders)\b/i,
    relatedKeywords: ['admin', 'dashboard', 'backoffice'],
    suggestedClarification: 'What actions must administrators perform inside the store dashboard?',
    missingReason: 'Admin dashboard scope is not specified.',
    addressedReason: 'Admin functionality was mentioned in the request.',
  },
  {
    decisionTitle: 'Security requirements',
    description: 'Align on PCI compliance, HTTPS, authentication controls, and data protection.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:pci|https|ssl|encryption|gdpr|security|2fa|oauth|secure)\b/i,
    reviewPattern: /\bsecure\b/i,
    relatedKeywords: ['security', 'ssl', 'pci', 'gdpr'],
    suggestedClarification: 'Are there specific security or payment compliance requirements beyond standard HTTPS and hosted checkout?',
    missingReason: 'Security and payment compliance requirements are not addressed.',
    addressedReason: 'Explicit security requirements were stated.',
    reviewReason: 'Security was mentioned vaguely without defining concrete requirements.',
  },
];

const MOBILE_CHECKLIST: DecisionTemplate[] = [
  {
    decisionTitle: 'Android/iOS platform requirements',
    description: 'Specify whether the app targets iOS, Android, or both, and minimum OS versions.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:ios|android|cross[- ]platform|react\s+native|flutter|swift|kotlin|iphone|ipad)\b/i,
    relatedKeywords: ['ios', 'android', 'flutter', 'react native'],
    suggestedClarification: 'Should the app launch on iOS, Android, or both simultaneously?',
    missingReason: 'Target mobile platforms (iOS/Android) are not specified.',
    addressedReason: 'Target mobile platform requirements were specified.',
  },
  {
    decisionTitle: 'User authentication',
    description: 'Define sign-up/login methods (email/password, OTP, social SSO, biometrics).',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:login|sign[- ]?in|sign[- ]?up|authentication|auth|otp|oauth|biometric|face\s*id)\b/i,
    relatedKeywords: ['login', 'auth', 'otp', 'signup'],
    suggestedClarification: 'Which sign-in methods are needed (email/password, phone OTP, Google/Apple SSO)?',
    missingReason: 'User authentication approach is not addressed.',
    addressedReason: 'Authentication requirements were referenced.',
  },
  {
    decisionTitle: 'Main application features',
    description: 'Enumerate core user flows and MVP features for the first release.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:features?|mvp|core\s+flows?|screens?|user\s+journey)\b/i,
    relatedKeywords: ['feature', 'mvp', 'screen'],
    suggestedClarification: 'What are the essential MVP features required for launch?',
    missingReason: 'Core mobile app features are not clearly listed.',
    addressedReason: 'Main app features were referenced in the request.',
  },
  {
    decisionTitle: 'User roles',
    description: 'Identify distinct user types (e.g., customer, staff, admin) and access boundaries.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:roles?|permissions?|admin|moderator|vendor|driver|staff|member)\b/i,
    relatedKeywords: ['role', 'permission', 'admin'],
    suggestedClarification: 'Are there multiple user roles with different permissions inside the app?',
    missingReason: 'User roles and permissions are not specified.',
    addressedReason: 'User roles were mentioned in the request.',
  },
  {
    decisionTitle: 'Backend and database requirements',
    description: 'Clarify whether an existing API/database exists or a new backend is required.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:backend|api|database|firebase|supabase|mongodb|postgres|graphql|rest)\b/i,
    relatedKeywords: ['backend', 'api', 'database', 'firebase'],
    suggestedClarification: 'Will the app connect to an existing backend/API, or should a new backend be built?',
    missingReason: 'Backend and data storage responsibilities are not specified.',
    addressedReason: 'Backend/database requirements were addressed.',
  },
  {
    decisionTitle: 'Notifications',
    description: 'Confirm whether push notifications, in-app alerts, or email/SMS alerts are needed.',
    priority: 'Medium',
    isRequiredForProject: false,
    addressedPattern: /\b(?:push\s+notifications?|notifications?|alerts?|sms|fcm|apns)\b/i,
    relatedKeywords: ['notification', 'push', 'alert'],
    suggestedClarification: 'Which events should trigger push, email, or SMS notifications?',
    missingReason: 'Notification requirements are not mentioned.',
    addressedReason: 'Notification needs were referenced.',
  },
  {
    decisionTitle: 'Offline functionality',
    description: 'Specify whether users must access or queue data without an internet connection.',
    priority: 'Medium',
    isRequiredForProject: false,
    addressedPattern: /\b(?:offline|local\s+storage|sync\s+later|without\s+internet|cached)\b/i,
    relatedKeywords: ['offline', 'sync', 'cache'],
    suggestedClarification: 'Should any features work offline and sync once connectivity returns?',
    missingReason: 'Offline support expectations are not specified.',
    addressedReason: 'Offline expectations were addressed.',
  },
  {
    decisionTitle: 'Device permissions',
    description: 'List required device capabilities (camera, GPS/location, contacts, microphone, files).',
    priority: 'Low',
    isRequiredForProject: false,
    addressedPattern: /\b(?:camera|gps|location|microphone|bluetooth|nfc|contacts|permissions?|gallery|photos?)\b/i,
    relatedKeywords: ['camera', 'gps', 'location', 'permission'],
    suggestedClarification: 'Which device hardware or permissions does the app require?',
    missingReason: 'Required device permissions are not specified.',
    addressedReason: 'Device capability/permission usage was mentioned.',
  },
  {
    decisionTitle: 'App publishing responsibility',
    description: 'Confirm who owns the Apple Developer and Google Play accounts and handles store submission.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:app\s+store|play\s+store|google\s+play|testflight|publish(?:ing)?|store\s+submission)\b/i,
    relatedKeywords: ['store', 'publish', 'submission'],
    suggestedClarification: 'Do you have Apple Developer / Google Play accounts, and who will manage store submission?',
    missingReason: 'App store account ownership and publishing responsibility are missing.',
    addressedReason: 'Publishing or store submission was mentioned.',
  },
  {
    decisionTitle: 'Acceptance criteria',
    description: 'Define device testing scope, bug thresholds, and release sign-off criteria.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:acceptance\s+criteria|definition\s+of\s+done|sign[- ]?off|uat|beta\s+test)\b/i,
    relatedKeywords: ['acceptance', 'uat', 'sign-off'],
    suggestedClarification: 'How will the app be tested and approved before store launch?',
    missingReason: 'Acceptance criteria are not defined in the request.',
    addressedReason: 'Acceptance criteria were addressed.',
  },
];

const GENERAL_SOFTWARE_CHECKLIST: DecisionTemplate[] = [
  {
    decisionTitle: 'Target users',
    description: 'Identify who will use the software and their primary goals.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:users?|customers?|employees?|teams?|operators?|clients?|target\s+audience)\b/i,
    relatedKeywords: ['user', 'customer', 'team'],
    suggestedClarification: 'Who are the primary end users of this software?',
    missingReason: 'Target user groups are not clearly described.',
    addressedReason: 'Target users were referenced in the request.',
  },
  {
    decisionTitle: 'Core functionality',
    description: 'Confirm the essential workflows, inputs, outputs, and business rules.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:core\s+feature|functionality|workflow|module|dashboard|report|automation)\b/i,
    relatedKeywords: ['feature', 'workflow', 'module'],
    suggestedClarification: 'What are the core workflows that must work in version 1?',
    missingReason: 'Core functional scope is not sufficiently detailed.',
    addressedReason: 'Core functionality was mentioned in the request.',
  },
  {
    decisionTitle: 'User roles and permissions',
    description: 'Define access levels (admin, editor, viewer, etc.) and authorization boundaries.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:roles?|permissions?|rbac|access\s+control|admin|viewer|editor)\b/i,
    relatedKeywords: ['role', 'permission', 'admin', 'rbac'],
    suggestedClarification: 'Which user roles exist and what can each role view or modify?',
    missingReason: 'User roles and permission rules are not defined.',
    addressedReason: 'Role or permission concepts were mentioned.',
  },
  {
    decisionTitle: 'Technical constraints',
    description: 'Clarify required programming languages, frameworks, browsers, or legacy compatibility.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:react|angular|vue|node|python|java|dotnet|\.net|typescript|stack|legacy|browser)\b/i,
    relatedKeywords: ['stack', 'react', 'node', 'python'],
    suggestedClarification: 'Are there mandatory technologies, frameworks, or platform constraints?',
    missingReason: 'No technical constraints or preferred stack are specified.',
    addressedReason: 'Technical constraints or stack details were mentioned.',
  },
  {
    decisionTitle: 'Data storage',
    description: 'Specify database expectations, data retention, backups, and migration needs.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:database|mongodb|postgres|mysql|sql|storage|backup|migration|retention)\b/i,
    relatedKeywords: ['database', 'storage', 'sql', 'backup'],
    suggestedClarification: 'Where should data be stored, and are backups or legacy data migrations needed?',
    missingReason: 'Data storage and persistence requirements are not addressed.',
    addressedReason: 'Data storage details were referenced.',
  },
  {
    decisionTitle: 'Integrations',
    description: 'Identify external APIs, webhooks, SSO providers, or third-party systems.',
    priority: 'Medium',
    isRequiredForProject: false,
    addressedPattern: /\b(?:integration|integrate|api|webhook|sso|crm|erp|slack|stripe|zapier)\b/i,
    relatedKeywords: ['integration', 'api', 'webhook'],
    suggestedClarification: 'Does this software need to integrate with any existing third-party tools or APIs?',
    missingReason: 'External system integrations are not specified.',
    addressedReason: 'Integration requirements were referenced.',
  },
  {
    decisionTitle: 'Security requirements',
    description: 'Clarify authentication, encryption, compliance (GDPR/SOC2/HIPAA), and audit logging.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:gdpr|hipaa|soc\s*2|encryption|audit\s+log|2fa|mfa|oauth|authentication|security)\b/i,
    reviewPattern: /\bsecure\b/i,
    relatedKeywords: ['security', 'gdpr', 'encryption', 'auth'],
    suggestedClarification: 'Are there specific security, compliance, or audit-logging requirements?',
    missingReason: 'Security expectations are not defined in the request.',
    addressedReason: 'Security requirements were mentioned.',
    reviewReason: 'Security was referenced vaguely without concrete criteria.',
  },
  {
    decisionTitle: 'Deployment',
    description: 'Confirm hosting environment, CI/CD, staging vs. production setup, and ownership.',
    priority: 'Medium',
    isRequiredForProject: true,
    addressedPattern: /\b(?:deploy|deployment|docker|kubernetes|aws|azure|gcp|vercel|ci\/cd|hosting|cloud)\b/i,
    relatedKeywords: ['deploy', 'hosting', 'docker', 'cloud'],
    suggestedClarification: 'Where will the application be deployed and who manages the cloud environment?',
    missingReason: 'Deployment environment and release process are not specified.',
    addressedReason: 'Deployment expectations were referenced.',
  },
  {
    decisionTitle: 'Maintenance responsibility',
    description: 'Define post-launch support, monitoring, bug fixing, and ownership.',
    priority: 'Low',
    isRequiredForProject: false,
    addressedPattern: /\b(?:maintenance|support|sla|post[- ]launch|monitoring|ongoing\s+updates?)\b/i,
    relatedKeywords: ['maintenance', 'support', 'sla'],
    suggestedClarification: 'Who will handle ongoing maintenance and support after launch?',
    missingReason: 'Post-launch maintenance responsibility is not addressed.',
    addressedReason: 'Maintenance/support expectations were mentioned.',
  },
  {
    decisionTitle: 'Acceptance criteria',
    description: 'Define measurable conditions for approving and closing the project.',
    priority: 'High',
    isRequiredForProject: true,
    addressedPattern: /\b(?:acceptance\s+criteria|definition\s+of\s+done|sign[- ]?off|uat|success\s+criteria)\b/i,
    relatedKeywords: ['acceptance', 'sign-off', 'criteria'],
    suggestedClarification: 'What acceptance criteria will be used to approve delivery?',
    missingReason: 'Acceptance criteria are not defined in the request.',
    addressedReason: 'Acceptance criteria were addressed.',
  },
];

function selectChecklist(projectCategory: string): { name: string; items: DecisionTemplate[] } {
  const normalized = projectCategory.trim().toLowerCase();

  if (normalized.includes('e-commerce') || normalized.includes('ecommerce') || normalized.includes('store')) {
    return { name: 'E-commerce Website Checklist', items: ECOMMERCE_CHECKLIST };
  }
  if (normalized.includes('mobile')) {
    return { name: 'Mobile Application Checklist', items: MOBILE_CHECKLIST };
  }
  if (normalized.includes('website') || normalized.includes('web')) {
    return { name: 'Website Development Checklist', items: WEBSITE_CHECKLIST };
  }
  if (normalized.includes('software')) {
    return { name: 'General Software Project Checklist', items: GENERAL_SOFTWARE_CHECKLIST };
  }

  return { name: 'General Checklist', items: GENERAL_SOFTWARE_CHECKLIST };
}

function findRelatedRequirementIds(
  requirements: IRequirementRecord[],
  keywords: string[]
): string[] {
  const matched: string[] = [];
  for (const req of requirements) {
    if (req.status === 'Missing' || req.category === 'Missing Decision') continue;
    const haystack = `${req.title} ${req.description} ${req.sourceEvidence}`.toLowerCase();
    if (keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      matched.push(req.title);
    }
  }
  return Array.from(new Set(matched));
}

function hasLinkedAmbiguity(
  ambiguities: IAmbiguityRecord[],
  relatedRequirementIds: string[],
  keywords: string[]
): boolean {
  return ambiguities.some((amb) => {
    if (relatedRequirementIds.includes(amb.relatedRequirementId)) return true;
    const haystack = `${amb.term} ${amb.ambiguityType}`.toLowerCase();
    return keywords.some((kw) => haystack.includes(kw.toLowerCase()));
  });
}

function evaluateContextualAddons(
  originalRequest: string,
  requirements: IRequirementRecord[],
  ambiguities: IAmbiguityRecord[]
): ICoverageDecisionRecord[] {
  const addons: ICoverageDecisionRecord[] = [];

  // Contextual check: if online ordering is mentioned tentatively in a non-ecommerce request
  const orderingMentioned = /\bonline\s+ordering\b/i.test(originalRequest);
  if (orderingMentioned) {
    const related = findRelatedRequirementIds(requirements, ['ordering']);
    const isTentative =
      /\b(?:maybe|possibly|later|might|could|perhaps|optional)\b[^.!?]*\bonline\s+ordering\b|\bonline\s+ordering\b[^.!?]*\b(?:maybe|possibly|later|might|could|perhaps|optional)\b/i.test(
        originalRequest
      ) || hasLinkedAmbiguity(ambiguities, related, ['ordering', 'later', 'maybe']);

    addons.push({
      decisionTitle: 'Online ordering scope',
      description:
        'Confirm whether online ordering (cart, payments, fulfillment) is part of the initial launch or deferred to a later phase.',
      category: 'Contextual Scope',
      priority: 'High',
      coverageStatus: isTentative ? 'Needs Review' : 'Addressed',
      relatedRequirementIds: related,
      reason: isTentative
        ? 'Online ordering was mentioned tentatively (e.g., "maybe ... later") and needs explicit phase confirmation.'
        : 'Online ordering was explicitly included in the client request.',
      suggestedClarification:
        'Should online ordering be included in Phase 1 or excluded from the initial launch?',
      isRequiredForProject: false,
    });
  }

  return addons;
}

export interface ProjectCoverageResult {
  decisions: ICoverageDecisionRecord[];
  summary: ICoverageSummary;
  checkedAt: Date;
}

/**
 * Evaluates a project's coverage against a category-specific decision checklist.
 * Deterministic, explainable, and idempotent (zero duplicate decisions on repeated calls).
 * Never fabricates source quotations.
 */
export function evaluateProjectCoverage(
  projectCategory: string,
  originalRequest: string,
  requirements: IRequirementRecord[],
  ambiguities: IAmbiguityRecord[] = []
): ProjectCoverageResult {
  const checklist = selectChecklist(projectCategory);
  const decisions: ICoverageDecisionRecord[] = [];
  const seenTitles = new Set<string>();

  for (const item of checklist.items) {
    if (seenTitles.has(item.decisionTitle)) continue;
    seenTitles.add(item.decisionTitle);

    const relatedRequirementIds = findRelatedRequirementIds(requirements, item.relatedKeywords);
    const matchesAddressed = item.addressedPattern.test(originalRequest);
    const matchesReview = item.reviewPattern ? item.reviewPattern.test(originalRequest) : false;
    const ambiguous = hasLinkedAmbiguity(ambiguities, relatedRequirementIds, item.relatedKeywords);

    let coverageStatus: CoverageStatus;
    let reason: string;

    if (matchesAddressed && !ambiguous) {
      coverageStatus = 'Addressed';
      reason = item.addressedReason;
    } else if (matchesAddressed && ambiguous) {
      coverageStatus = 'Needs Review';
      reason = item.reviewReason ?? `${item.addressedReason} However, related ambiguity requires clarification.`;
    } else if (matchesReview) {
      coverageStatus = 'Needs Review';
      reason = item.reviewReason ?? 'Mentioned in the request but requires further clarification before confirming.';
    } else {
      coverageStatus = 'Missing';
      reason = item.missingReason;
    }

    decisions.push({
      decisionTitle: item.decisionTitle,
      description: item.description,
      category: checklist.name,
      priority: item.priority,
      coverageStatus,
      relatedRequirementIds,
      reason,
      suggestedClarification: item.suggestedClarification,
      isRequiredForProject: item.isRequiredForProject,
    });
  }

  for (const addon of evaluateContextualAddons(originalRequest, requirements, ambiguities)) {
    if (!seenTitles.has(addon.decisionTitle)) {
      seenTitles.add(addon.decisionTitle);
      decisions.push(addon);
    }
  }

  const summary: ICoverageSummary = {
    checklistUsed: checklist.name,
    totalEvaluated: decisions.length,
    addressedCount: decisions.filter((d) => d.coverageStatus === 'Addressed').length,
    missingCount: decisions.filter((d) => d.coverageStatus === 'Missing').length,
    needsReviewCount: decisions.filter((d) => d.coverageStatus === 'Needs Review').length,
    notApplicableCount: decisions.filter((d) => d.coverageStatus === 'Not Applicable').length,
  };

  return {
    decisions,
    summary,
    checkedAt: new Date(),
  };
}
