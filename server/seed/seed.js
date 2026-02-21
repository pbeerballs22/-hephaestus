const store = require('../models/store');

function seed() {
  // ---------------------------------------------------------------------------
  // Knowledge Base Articles
  // ---------------------------------------------------------------------------
  store.clear('knowledgeBase');
  store.bulkCreate('knowledgeBase', [
    { id: "KB001", title: "Order Cancellation Process", category: "Order Management", lastUpdated: "2024-11-15", tier: "tier1", teams: ["customer", "shopper"] },
    { id: "KB002", title: "Refund Processing Guidelines", category: "Payment & Billing", lastUpdated: "2024-10-20", tier: "tier2", teams: ["customer"] },
    { id: "KB003", title: "Partner Onboarding Procedures", category: "Partner Operations", lastUpdated: "2024-09-05", tier: "tier2", teams: ["partner"] },
    { id: "KB004", title: "Delivery Time Guarantees", category: "Delivery Issues", lastUpdated: "2024-08-12", tier: "tier1", teams: ["customer", "shopper"] },
    { id: "KB005", title: "Promotional Code Application", category: "Promotions & Discounts", lastUpdated: "2024-11-01", tier: "tier1", teams: ["customer"] },
    { id: "KB006", title: "Data Privacy Compliance", category: "Compliance & Legal", lastUpdated: "2024-06-30", tier: "tier3", teams: ["customer", "partner"] },
    { id: "KB007", title: "Payment Method Troubleshooting", category: "Technical Support", lastUpdated: "2024-10-10", tier: "tier1", teams: ["customer"] },
    { id: "KB008", title: "Shopper Rating System", category: "Shopper Guidelines", lastUpdated: "2024-07-22", tier: "tier1", teams: ["shopper"] },
    { id: "KB009", title: "Product Substitution Policy", category: "Product Availability", lastUpdated: "2024-09-18", tier: "tier1", teams: ["customer", "shopper"] },
    { id: "KB010", title: "Dispute Resolution Process", category: "Returns & Refunds", lastUpdated: "2024-08-05", tier: "tier3", teams: ["customer", "partner"] },
  ]);

  // ---------------------------------------------------------------------------
  // Training Materials
  // ---------------------------------------------------------------------------
  store.clear('trainingMaterials');
  store.bulkCreate('trainingMaterials', [
    { id: "TRN001", title: "New Agent Onboarding - Customer Support Fundamentals", type: "course", category: "Onboarding", duration: 8, lastUpdated: "2024-09-15", tier: "tier1", teams: ["customer"], topics: ["app navigation", "order basics", "customer communication", "tool overview"], completionRate: 94, version: "3.2" },
    { id: "TRN002", title: "Refund & Cancellation Handling", type: "module", category: "Payment & Billing", duration: 45, lastUpdated: "2024-10-01", tier: "tier2", teams: ["customer", "partner"], topics: ["refund policy", "cancellation workflow", "exceptions", "escalation"], completionRate: 87, version: "2.1" },
    { id: "TRN003", title: "Partner Portal Deep Dive", type: "video", category: "Partner Operations", duration: 30, lastUpdated: "2024-08-20", tier: "tier2", teams: ["partner"], topics: ["portal navigation", "inventory management", "order fulfillment", "reporting"], completionRate: 76, version: "1.5" },
    { id: "TRN004", title: "Shopper App Troubleshooting", type: "module", category: "Technical Support", duration: 60, lastUpdated: "2024-07-10", tier: "tier1", teams: ["shopper"], topics: ["app errors", "GPS issues", "payment problems", "batch management"], completionRate: 91, version: "2.8" },
    { id: "TRN005", title: "Compliance & Data Privacy Essentials", type: "certification", category: "Compliance & Legal", duration: 4, lastUpdated: "2024-06-01", tier: "tier3", teams: ["customer", "shopper", "partner"], topics: ["PII handling", "GDPR", "data retention", "security protocols"], completionRate: 100, version: "1.0", mandatory: true },
    { id: "TRN006", title: "De-escalation Techniques", type: "simulation", category: "Customer Communication", duration: 90, lastUpdated: "2024-11-05", tier: "tier2", teams: ["customer", "shopper"], topics: ["angry customers", "empathy", "resolution strategies", "tone management"], completionRate: 82, version: "2.0" },
    { id: "TRN007", title: "Promotional Campaigns Quick Guide", type: "quickRef", category: "Promotions & Discounts", duration: 10, lastUpdated: "2024-11-10", tier: "tier1", teams: ["customer"], topics: ["promo codes", "campaign rules", "stacking policies", "troubleshooting"], completionRate: 95, version: "4.1" },
    { id: "TRN008", title: "Delivery Exception Handling", type: "module", category: "Delivery Issues", duration: 40, lastUpdated: "2024-09-25", tier: "tier1", teams: ["customer", "shopper"], topics: ["late deliveries", "missing items", "damaged goods", "redelivery"], completionRate: 88, version: "3.0" },
    { id: "TRN009", title: "Executive Escalation Protocol", type: "certification", category: "Escalation Management", duration: 2, lastUpdated: "2024-05-15", tier: "tier3", teams: ["customer", "partner"], topics: ["exec handling", "SLA requirements", "documentation", "follow-up"], completionRate: 100, version: "1.2", mandatory: true },
    { id: "TRN010", title: "Payment Processing Systems Overview", type: "video", category: "Payment & Billing", duration: 25, lastUpdated: "2024-10-15", tier: "tier1", teams: ["customer"], topics: ["payment methods", "transaction flow", "error codes", "retry logic"], completionRate: 79, version: "2.3" },
  ]);

  // ---------------------------------------------------------------------------
  // WFM Projections
  // ---------------------------------------------------------------------------
  store.clear('wfmProjections');
  store.create('wfmProjections', {
    id: 'default',
    currentStaffing: {
      customer: {
        tier1: { headcount: 45, avgHandleTime: 8, occupancy: 0.82, serviceLevelTarget: 0.80 },
        tier2: { headcount: 18, avgHandleTime: 15, occupancy: 0.75, serviceLevelTarget: 0.75 },
        tier3: { headcount: 6, avgHandleTime: 25, occupancy: 0.65, serviceLevelTarget: 0.90 },
      },
      shopper: {
        tier1: { headcount: 30, avgHandleTime: 6, occupancy: 0.85, serviceLevelTarget: 0.85 },
        tier2: { headcount: 12, avgHandleTime: 12, occupancy: 0.78, serviceLevelTarget: 0.75 },
        tier3: { headcount: 4, avgHandleTime: 20, occupancy: 0.60, serviceLevelTarget: 0.90 },
      },
      partner: {
        tier1: { headcount: 15, avgHandleTime: 10, occupancy: 0.75, serviceLevelTarget: 0.80 },
        tier2: { headcount: 8, avgHandleTime: 18, occupancy: 0.70, serviceLevelTarget: 0.75 },
        tier3: { headcount: 3, avgHandleTime: 30, occupancy: 0.55, serviceLevelTarget: 0.90 },
      },
    },
    volumeBaseline: {
      customer: { tier1: 1200, tier2: 280, tier3: 45 },
      shopper: { tier1: 800, tier2: 150, tier3: 25 },
      partner: { tier1: 200, tier2: 80, tier3: 15 },
    },
    trainingCapacity: { tier1: 8, tier2: 4, tier3: 2 },
    leadTimes: { hiring: 4, tier1Training: 2, tier2Training: 3, tier3Training: 4 },
  });

  // ---------------------------------------------------------------------------
  // Sierra Chatbot Flows
  // ---------------------------------------------------------------------------
  store.clear('sierraFlows');
  store.bulkCreate('sierraFlows', [
    { id: "SRF001", name: "Order Status Check", type: "transactional", category: "Order Management", containmentRate: 0.78, avgSessionDuration: 45, handoffRate: 0.22, handoffQueue: "customer_tier1", lastUpdated: "2024-11-01", intents: ["check_order", "track_delivery", "order_eta"], isActive: true },
    { id: "SRF002", name: "Cancellation Request", type: "transactional", category: "Order Management", containmentRate: 0.65, avgSessionDuration: 90, handoffRate: 0.35, handoffQueue: "customer_tier1", lastUpdated: "2024-10-15", intents: ["cancel_order", "cancel_subscription", "cancel_delivery"], isActive: true },
    { id: "SRF003", name: "Payment Issues", type: "troubleshooting", category: "Payment & Billing", containmentRate: 0.52, avgSessionDuration: 120, handoffRate: 0.48, handoffQueue: "customer_tier2", lastUpdated: "2024-09-20", intents: ["payment_failed", "add_payment", "payment_error"], isActive: true },
    { id: "SRF004", name: "Refund Status", type: "transactional", category: "Payment & Billing", containmentRate: 0.71, avgSessionDuration: 60, handoffRate: 0.29, handoffQueue: "customer_tier1", lastUpdated: "2024-10-25", intents: ["refund_status", "refund_timeline", "missing_refund"], isActive: true },
    { id: "SRF005", name: "Shopper App Issues", type: "troubleshooting", category: "Technical Support", containmentRate: 0.45, avgSessionDuration: 150, handoffRate: 0.55, handoffQueue: "shopper_tier1", lastUpdated: "2024-08-30", intents: ["app_crash", "gps_issue", "batch_problem"], isActive: true },
    { id: "SRF006", name: "Promotional Code Help", type: "faq", category: "Promotions & Discounts", containmentRate: 0.85, avgSessionDuration: 30, handoffRate: 0.15, handoffQueue: "customer_tier1", lastUpdated: "2024-11-10", intents: ["promo_not_working", "promo_eligibility", "promo_expired"], isActive: true },
    { id: "SRF007", name: "Partner Inventory Sync", type: "troubleshooting", category: "Partner Operations", containmentRate: 0.38, avgSessionDuration: 180, handoffRate: 0.62, handoffQueue: "partner_tier2", lastUpdated: "2024-07-15", intents: ["inventory_mismatch", "stock_update", "catalog_issue"], isActive: true },
    { id: "SRF008", name: "Delivery ETA Updates", type: "proactive", category: "Delivery Issues", containmentRate: 0.92, avgSessionDuration: 20, handoffRate: 0.08, handoffQueue: "customer_tier1", lastUpdated: "2024-11-05", intents: ["eta_inquiry", "late_delivery", "delivery_window"], isActive: true },
  ]);

  // ---------------------------------------------------------------------------
  // Analyses (empty at start)
  // ---------------------------------------------------------------------------
  store.clear('analyses');

  console.log('✅ Seed data loaded:');
  console.log(`   ${store.count('knowledgeBase')} KB articles`);
  console.log(`   ${store.count('trainingMaterials')} training materials`);
  console.log(`   ${store.count('sierraFlows')} Sierra flows`);
  console.log(`   ${store.count('wfmProjections')} WFM projection sets`);
}

module.exports = seed;

// Run directly: node seed/seed.js
if (require.main === module) {
  seed();
}
