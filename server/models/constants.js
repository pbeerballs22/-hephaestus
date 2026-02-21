// ============================================================================
// TIER DEFINITIONS
// ============================================================================

const TIER_DEFINITIONS = {
  tier1: {
    name: "Tier 1 - Frontline",
    description: "General inquiries, basic troubleshooting, order status",
    color: "#10B981",
    maxComplexity: 3,
    skills: ["Basic app navigation", "Order tracking", "Account basics", "FAQ responses"],
  },
  tier2: {
    name: "Tier 2 - Specialist",
    description: "Complex issues, escalations, partner inquiries",
    color: "#F59E0B",
    maxComplexity: 7,
    skills: ["Refund processing", "Partner coordination", "Technical troubleshooting", "Policy exceptions"],
  },
  tier3: {
    name: "Tier 3 - Expert/Compliance",
    description: "Legal, compliance, executive escalations, complex disputes",
    color: "#EF4444",
    maxComplexity: 10,
    skills: ["Legal compliance", "Regulatory issues", "Executive handling", "Complex investigations"],
  },
};

// ============================================================================
// TEAM TYPES
// ============================================================================

const TEAM_TYPES = {
  customer: { name: "Customer Support", color: "#6366F1" },
  shopper: { name: "Shopper Support", color: "#8B5CF6" },
  partner: { name: "Retail Partner Support", color: "#EC4899" },
};

// ============================================================================
// ARTICLE & TRAINING CATEGORIES
// ============================================================================

const ARTICLE_CATEGORIES = [
  "App Features", "Order Management", "Payment & Billing", "Account Management",
  "Delivery Issues", "Product Availability", "Promotions & Discounts", "Partner Operations",
  "Shopper Guidelines", "Compliance & Legal", "Technical Support", "Returns & Refunds",
];

const TRAINING_TYPES = {
  course: { name: "Full Course", icon: "📚", color: "#6366F1", durationUnit: "hours" },
  module: { name: "Training Module", icon: "📖", color: "#8B5CF6", durationUnit: "minutes" },
  video: { name: "Video Training", icon: "🎬", color: "#EC4899", durationUnit: "minutes" },
  quickRef: { name: "Quick Reference", icon: "📋", color: "#10B981", durationUnit: "minutes" },
  simulation: { name: "Simulation/Role-play", icon: "🎭", color: "#F59E0B", durationUnit: "minutes" },
  certification: { name: "Certification", icon: "🏆", color: "#EF4444", durationUnit: "hours" },
};

// ============================================================================
// SIERRA CHATBOT CONFIG
// ============================================================================

const SIERRA_CONFIG = {
  environments: {
    sandbox: "https://sandbox.sierra.ai/api/v1",
    production: "https://api.sierra.ai/v1",
  },
  flowTypes: {
    faq: { name: "FAQ Flow", icon: "❓", description: "Simple Q&A, deflection" },
    transactional: { name: "Transactional Flow", icon: "💳", description: "Order status, cancellations, refunds" },
    troubleshooting: { name: "Troubleshooting Flow", icon: "🔧", description: "Guided diagnostics" },
    handoff: { name: "Handoff Flow", icon: "🤝", description: "Escalation to human agent" },
    proactive: { name: "Proactive Flow", icon: "📢", description: "Outbound notifications" },
  },
};

module.exports = {
  TIER_DEFINITIONS,
  TEAM_TYPES,
  ARTICLE_CATEGORIES,
  TRAINING_TYPES,
  SIERRA_CONFIG,
};
