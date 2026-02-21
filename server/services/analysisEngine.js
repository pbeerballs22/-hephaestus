const { v4: uuidv4 } = require('uuid');
const { TIER_DEFINITIONS, TEAM_TYPES } = require('../models/constants');

// ============================================================================
// MAIN ANALYSIS FUNCTION
// ============================================================================

function analyzePRD(prdText, knowledgeBase, trainingMaterials, wfmProjections, sierraFlows) {
  const analysis = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    productName: "",
    launchDate: "",
    summary: "",
    features: [],
    impactedTeams: [],
    kbArticles: { needsUpdate: [], needsCreation: [], noChange: [] },
    trainingMaterials: { needsUpdate: [], needsCreation: [], canLeverage: [], gapAnalysis: [] },
    trainingRecommendations: [],
    routingChanges: [],
    huddleNotes: [],
    actionItems: [],
    riskFlags: [],
    complianceFlags: [],
    integrationNotes: { salesforce: [], genesys: [], sierra: [] },
    wfmImpact: {
      volumeProjections: [],
      staffingRecommendations: [],
      hiringNeeds: [],
      trainingPipeline: [],
      leadTimeAlerts: [],
    },
    chatbotFlows: {
      needsUpdate: [],
      needsCreation: [],
      canLeverage: [],
      containmentImpact: null,
    },
  };

  const lowerPRD = prdText.toLowerCase();

  // ---- Extract metadata ----
  const nameMatch = prdText.match(/(?:product\s*name|feature\s*name|project\s*name)[:\s]+([^\n]+)/i);
  analysis.productName = nameMatch ? nameMatch[1].trim() : "New Product Launch";

  const dateMatch = prdText.match(/(?:launch\s*date|release\s*date|go[\s-]*live)[:\s]+([^\n]+)/i);
  analysis.launchDate = dateMatch ? dateMatch[1].trim() : "TBD";

  const summaryMatch = prdText.match(/(?:summary|overview|description)[:\s]+([^\n]+(?:\n(?![A-Z][a-z]+:)[^\n]+)*)/i);
  analysis.summary = summaryMatch ? summaryMatch[1].trim().substring(0, 500) : prdText.substring(0, 500);

  // ---- Extract features ----
  const featurePatterns = [
    /(?:features?|capabilities|functionality)[:\s]*\n((?:[-•*]\s*[^\n]+\n?)+)/gi,
    /(?:what's new|changes|updates)[:\s]*\n((?:[-•*]\s*[^\n]+\n?)+)/gi,
  ];

  const extractedFeatures = [];
  featurePatterns.forEach((pattern) => {
    const matches = prdText.match(pattern);
    if (matches) {
      matches.forEach((match) => {
        const items = match.match(/[-•*]\s*([^\n]+)/g);
        if (items) {
          items.forEach((item) => {
            const cleanItem = item.replace(/^[-•*]\s*/, '').trim();
            if (cleanItem.length > 5) extractedFeatures.push(cleanItem);
          });
        }
      });
    }
  });

  const complexityKeywords = {
    high: ['compliance', 'legal', 'regulation', 'payment', 'security', 'dispute', 'escalation', 'investigation'],
    medium: ['refund', 'cancellation', 'partner', 'integration', 'workflow', 'process', 'policy'],
    low: ['display', 'notification', 'update', 'view', 'list', 'search', 'filter'],
  };

  extractedFeatures.forEach((feature, index) => {
    const lower = feature.toLowerCase();
    let complexity = 3;
    if (complexityKeywords.high.some((k) => lower.includes(k))) complexity = 8;
    else if (complexityKeywords.medium.some((k) => lower.includes(k))) complexity = 5;
    else if (complexityKeywords.low.some((k) => lower.includes(k))) complexity = 2;

    analysis.features.push({
      id: `F${String(index + 1).padStart(3, '0')}`,
      name: feature,
      complexity,
      tier: complexity > 7 ? 'tier3' : complexity > 4 ? 'tier2' : 'tier1',
    });
  });

  if (analysis.features.length === 0) {
    const sentences = prdText.split(/[.!?]+/).filter((s) => s.trim().length > 20);
    sentences.slice(0, 5).forEach((sentence, index) => {
      analysis.features.push({
        id: `F${String(index + 1).padStart(3, '0')}`,
        name: sentence.trim().substring(0, 100),
        complexity: 4,
        tier: 'tier2',
      });
    });
  }

  // ---- Impacted teams ----
  const teamKeywords = {
    customer: ['customer', 'user', 'shopper', 'order', 'delivery', 'app', 'checkout', 'payment'],
    shopper: ['shopper', 'driver', 'delivery', 'pickup', 'batch', 'rating', 'earning'],
    partner: ['partner', 'retailer', 'store', 'merchant', 'inventory', 'catalog', 'integration'],
  };

  Object.entries(teamKeywords).forEach(([team, keywords]) => {
    if (keywords.some((k) => lowerPRD.includes(k))) analysis.impactedTeams.push(team);
  });
  if (analysis.impactedTeams.length === 0) analysis.impactedTeams = ['customer'];

  // ---- Knowledge base analysis ----
  knowledgeBase.forEach((article) => {
    const articleKeywords = article.title.toLowerCase().split(' ');
    const relevance = articleKeywords.filter((k) => lowerPRD.includes(k) && k.length > 3).length;

    if (relevance > 0) {
      const daysSinceUpdate = Math.floor((Date.now() - new Date(article.lastUpdated).getTime()) / 86400000);
      if (relevance >= 2 || daysSinceUpdate > 90) {
        analysis.kbArticles.needsUpdate.push({
          ...article,
          relevanceScore: relevance,
          daysSinceUpdate,
          updateReason: relevance >= 2 ? "High relevance to new product features" : "Article outdated and may need refresh",
          priority: relevance >= 2 ? "High" : daysSinceUpdate > 180 ? "High" : "Medium",
        });
      } else {
        analysis.kbArticles.noChange.push(article);
      }
    }
  });

  // New articles needed
  analysis.features.forEach((feature) => {
    const featureLower = feature.name.toLowerCase();
    let needsNew = true;
    analysis.kbArticles.needsUpdate.forEach((article) => {
      if (article.title.toLowerCase().split(' ').some((w) => featureLower.includes(w))) needsNew = false;
    });
    if (needsNew && feature.complexity >= 4) {
      analysis.kbArticles.needsCreation.push({
        suggestedTitle: `${analysis.productName}: ${feature.name.substring(0, 50)}`,
        relatedFeature: feature.id,
        category: _determineCategory(feature.name),
        tier: feature.tier,
        teams: analysis.impactedTeams,
        priority: feature.complexity >= 7 ? "High" : "Medium",
      });
    }
  });

  // ---- Training materials analysis ----
  _analyzeTraining(analysis, trainingMaterials);

  // ---- Huddle notes ----
  analysis.features.forEach((feature) => {
    if (feature.complexity < 4) {
      analysis.huddleNotes.push({
        title: `New Feature: ${feature.name.substring(0, 50)}`,
        type: "FYI",
        content: `Low-complexity feature launching with ${analysis.productName}. Basic awareness recommended.`,
        targetTeams: analysis.impactedTeams,
        urgency: "Low",
      });
    }
  });

  if (analysis.launchDate && analysis.launchDate !== "TBD") {
    analysis.huddleNotes.push({
      title: `Launch Timeline: ${analysis.productName}`,
      type: "Timeline",
      content: `Product launch scheduled for ${analysis.launchDate}. Ensure all teams are prepared.`,
      targetTeams: analysis.impactedTeams,
      urgency: "Medium",
    });
  }

  // ---- Routing changes ----
  if (analysis.features.some((f) => f.complexity >= 7)) {
    analysis.routingChanges.push({
      type: "New Skill Group",
      priority: "High",
      description: `Create specialized skill group for ${analysis.productName} complex issues`,
      fromTier: "tier1",
      toTier: "tier3",
      criteria: `Contacts mentioning "${analysis.productName}" with compliance/legal keywords`,
      genesysConfig: { skillName: `${analysis.productName.replace(/\s+/g, '_')}_Expert`, priority: 10, timeout: 120 },
      salesforceConfig: { queueName: `${analysis.productName.replace(/\s+/g, '_')}_Escalation`, escalationRule: true },
    });
  }

  if (analysis.features.length >= 3) {
    analysis.routingChanges.push({
      type: "IVR Update",
      priority: "Medium",
      description: `Add ${analysis.productName} option to IVR menu`,
      genesysConfig: { menuOption: analysis.productName, dtmf: "TBD", targetQueue: `${analysis.productName.replace(/\s+/g, '_')}_General` },
    });
  }

  // ---- Compliance flags ----
  const complianceKeywords = ['payment', 'financial', 'personal data', 'pii', 'legal', 'regulation', 'hipaa', 'pci', 'gdpr'];
  complianceKeywords.forEach((kw) => {
    if (lowerPRD.includes(kw)) {
      analysis.complianceFlags.push({
        keyword: kw,
        severity: "High",
        recommendation: `Legal/Compliance review required - ${kw} related functionality detected`,
        reviewTeam: "tier3",
      });
    }
  });

  // ---- Risk flags ----
  if (analysis.features.length > 10) {
    analysis.riskFlags.push({ type: "Scope", severity: "Medium", description: "Large number of features may impact training timeline" });
  }
  if (analysis.kbArticles.needsUpdate.length > 5) {
    analysis.riskFlags.push({ type: "Documentation", severity: "High", description: `${analysis.kbArticles.needsUpdate.length} articles need updates - significant documentation effort required` });
  }

  // ---- Integration notes ----
  analysis.integrationNotes.salesforce = [
    { type: "Case Type", action: `Create new case type: ${analysis.productName}`, details: "Add to picklist values in Case object" },
    { type: "Queue", action: `Create queue: ${analysis.productName.replace(/\s+/g, '_')}_Queue`, details: "Configure queue membership based on impacted teams" },
    { type: "Knowledge", action: "Update Knowledge article types", details: `${analysis.kbArticles.needsCreation.length} new articles, ${analysis.kbArticles.needsUpdate.length} updates` },
  ];

  analysis.integrationNotes.genesys = [
    { type: "Skill", action: `Create skill: ${analysis.productName.replace(/\s+/g, '_')}`, details: "Assign to agents after training completion" },
    { type: "Queue", action: `Create queue: ${analysis.productName.replace(/\s+/g, '_')}_Queue`, details: "Configure routing rules and SLA settings" },
    { type: "IVR", action: "Update IVR flow", details: "Add menu option for new product inquiries" },
  ];

  // ---- Action items ----
  let actionId = 1;
  const act = (type, action, title, priority, owner, offsetDays, details) => {
    analysis.actionItems.push({
      id: `ACT${String(actionId++).padStart(3, '0')}`,
      type, action, title, priority, owner,
      dueDate: _calculateDueDate(analysis.launchDate, offsetDays),
      status: "Pending",
      details,
    });
  };

  analysis.kbArticles.needsCreation.forEach((a) => act("Knowledge Base", "Create Article", a.suggestedTitle, a.priority, "KB Team", -14, a));
  analysis.kbArticles.needsUpdate.forEach((a) => act("Knowledge Base", "Update Article", a.title, a.priority, "KB Team", -7, a));
  analysis.trainingMaterials.needsCreation.forEach((t) => act("Training", "Create Material", t.suggestedTitle, t.priority, "Training Team", -21, { ...t, actionType: "creation" }));
  analysis.trainingMaterials.needsUpdate.forEach((t) => act("Training", "Update Material", `Update: ${t.title}`, t.priority, "Training Team", -14, { ...t, actionType: "update" }));
  analysis.trainingRecommendations.forEach((t) => act("Training", t.type, t.description, t.priority, "Training Team", -21, t));
  analysis.routingChanges.forEach((c) => act("Routing", c.type, c.description, c.priority, "Systems Team", -3, c));

  // ---- WFM Impact ----
  _analyzeWFM(analysis, wfmProjections, actionId);

  // ---- Sierra Chatbot Flows ----
  _analyzeSierraFlows(analysis, sierraFlows, actionId);

  return analysis;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function _determineCategory(featureName) {
  const lower = featureName.toLowerCase();
  if (lower.includes('payment') || lower.includes('billing')) return "Payment & Billing";
  if (lower.includes('order') || lower.includes('checkout')) return "Order Management";
  if (lower.includes('delivery') || lower.includes('shipping')) return "Delivery Issues";
  if (lower.includes('refund') || lower.includes('return')) return "Returns & Refunds";
  if (lower.includes('promo') || lower.includes('discount')) return "Promotions & Discounts";
  if (lower.includes('account') || lower.includes('profile')) return "Account Management";
  if (lower.includes('partner') || lower.includes('store')) return "Partner Operations";
  if (lower.includes('shopper') || lower.includes('driver')) return "Shopper Guidelines";
  return "App Features";
}

function _calculateDueDate(launchDate, offsetDays) {
  if (!launchDate || launchDate === "TBD") {
    const d = new Date();
    d.setDate(d.getDate() + Math.abs(offsetDays) + 14);
    return d.toISOString().split('T')[0];
  }
  try {
    const d = new Date(launchDate);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  } catch {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  }
}

function _analyzeTraining(analysis, trainingMaterials) {
  const lowerPRD = analysis.summary.toLowerCase();

  trainingMaterials.forEach((training) => {
    const trainingKeywords = [...training.title.toLowerCase().split(' '), ...training.topics.map((t) => t.toLowerCase())];
    const relevantKeywords = trainingKeywords.filter((k) => lowerPRD.includes(k) && k.length > 3);
    const relevanceScore = relevantKeywords.length;
    const teamOverlap = training.teams.filter((t) => analysis.impactedTeams.includes(t)).length;
    const daysSinceUpdate = Math.floor((Date.now() - new Date(training.lastUpdated).getTime()) / 86400000);

    if (relevanceScore > 0 || teamOverlap > 0) {
      const isOutdated = daysSinceUpdate > 120;
      const hasHighRelevance = relevanceScore >= 2;

      if (hasHighRelevance && isOutdated) {
        analysis.trainingMaterials.needsUpdate.push({
          ...training, relevanceScore, daysSinceUpdate, matchedKeywords: relevantKeywords,
          updateReason: `Outdated (${daysSinceUpdate} days) and relevant to new features`,
          priority: training.mandatory ? "Critical" : "High",
          suggestedChanges: [`Review and verify accuracy of existing content`],
        });
      } else if (relevanceScore > 0 || teamOverlap > 0) {
        analysis.trainingMaterials.canLeverage.push({
          ...training, relevanceScore, matchedKeywords: relevantKeywords,
          leverageReason: teamOverlap > 0 && relevanceScore === 0
            ? "Same target team - consider adding product-specific section"
            : "Existing content covers related topics",
          recommendedAction: relevanceScore >= 2 ? "Add supplementary module for new features" : "Reference in new product training",
        });
      }
    }
  });

  // Identify training gaps
  const coveredTopics = new Set();
  [...analysis.trainingMaterials.needsUpdate, ...analysis.trainingMaterials.canLeverage]
    .forEach((t) => t.topics?.forEach((topic) => coveredTopics.add(topic.toLowerCase())));

  analysis.features.forEach((feature) => {
    const featureWords = feature.name.toLowerCase().split(' ').filter((w) => w.length > 3);
    const isCovered = featureWords.some((word) => [...coveredTopics].some((topic) => topic.includes(word) || word.includes(topic)));

    if (!isCovered && feature.complexity >= 4) {
      let recommendedType = 'quickRef', estimatedDuration = 15;
      if (feature.complexity >= 8) { recommendedType = 'certification'; estimatedDuration = 120; }
      else if (feature.complexity >= 6) { recommendedType = 'module'; estimatedDuration = 60; }
      else if (feature.complexity >= 4) { recommendedType = 'video'; estimatedDuration = 30; }

      analysis.trainingMaterials.needsCreation.push({
        suggestedTitle: `${analysis.productName}: ${feature.name.substring(0, 50)} Training`,
        relatedFeature: feature.id,
        featureComplexity: feature.complexity,
        recommendedType, estimatedDuration,
        tier: feature.tier,
        teams: analysis.impactedTeams,
        priority: feature.complexity >= 7 ? "High" : "Medium",
        suggestedTopics: feature.name.toLowerCase().split(' ').filter((w) => w.length > 3).slice(0, 5),
      });
    }
  });

  // Gap analysis summary
  const totalFeatures = analysis.features.length;
  const coveredByExisting = analysis.trainingMaterials.canLeverage.length;
  const needingUpdates = analysis.trainingMaterials.needsUpdate.length;
  const needingCreation = analysis.trainingMaterials.needsCreation.length;

  analysis.trainingMaterials.gapAnalysis = {
    summary: {
      totalFeatures,
      highComplexityCount: analysis.features.filter((f) => f.complexity >= 6).length,
      trainingCoverage: Math.round((coveredByExisting / Math.max(totalFeatures, 1)) * 100),
      existingMaterialsLeveraged: coveredByExisting,
      materialsNeedingUpdate: needingUpdates,
      newMaterialsRequired: needingCreation,
    },
    recommendations: [],
  };

  if (needingCreation > 3) {
    analysis.trainingMaterials.gapAnalysis.recommendations.push({
      type: "Comprehensive Training Program", priority: "High",
      description: `${needingCreation} new training materials needed. Consider creating a unified training program for ${analysis.productName}.`,
      estimatedEffort: `${Math.ceil(needingCreation * 4)} hours development time`,
    });
  }

  // Training recommendations
  const highComplexity = analysis.features.filter((f) => f.complexity >= 6);
  if (highComplexity.length > 0) {
    analysis.trainingRecommendations.push({
      type: "Formal Training", priority: "High",
      description: `Comprehensive training required for ${highComplexity.length} high-complexity features`,
      features: highComplexity.map((f) => f.name),
      estimatedDuration: `${Math.ceil(highComplexity.length * 0.5)} hours`,
      targetAudience: analysis.impactedTeams.map((t) => TEAM_TYPES[t].name).join(", "),
      deliveryMethod: "Live webinar + recorded sessions",
    });
  }

  const medComplexity = analysis.features.filter((f) => f.complexity >= 4 && f.complexity < 6);
  if (medComplexity.length > 0) {
    analysis.trainingRecommendations.push({
      type: "Quick Reference Guide", priority: "Medium",
      description: `Quick reference materials for ${medComplexity.length} medium-complexity features`,
      features: medComplexity.map((f) => f.name),
      estimatedDuration: "30 minutes review",
      targetAudience: analysis.impactedTeams.map((t) => TEAM_TYPES[t].name).join(", "),
      deliveryMethod: "Self-service documentation",
    });
  }
}

function _analyzeWFM(analysis, wfmProjections, actionId) {
  if (!wfmProjections) return;

  const volumeMultipliers = {
    tier1: 1 + analysis.features.filter((f) => f.complexity <= 4).length * 0.05,
    tier2: 1 + analysis.features.filter((f) => f.complexity > 4 && f.complexity <= 7).length * 0.08,
    tier3: 1 + analysis.features.filter((f) => f.complexity > 7).length * 0.12,
  };

  analysis.impactedTeams.forEach((team) => {
    if (!wfmProjections.volumeBaseline[team]) return;

    ['tier1', 'tier2', 'tier3'].forEach((tier) => {
      const baseVolume = wfmProjections.volumeBaseline[team][tier];
      const projectedVolume = Math.ceil(baseVolume * volumeMultipliers[tier]);
      const volumeIncrease = projectedVolume - baseVolume;

      if (volumeIncrease > 0) {
        analysis.wfmImpact.volumeProjections.push({
          team: TEAM_TYPES[team].name, tier: TIER_DEFINITIONS[tier].name,
          currentVolume: baseVolume, projectedVolume, volumeIncrease,
          percentIncrease: ((volumeIncrease / baseVolume) * 100).toFixed(1),
        });
      }

      // Staffing needs
      const current = wfmProjections.currentStaffing[team]?.[tier];
      if (!current) return;

      const contactsPerAgentPerDay = (8 * 60) / current.avgHandleTime * current.occupancy;
      const requiredHeadcount = Math.ceil(projectedVolume / contactsPerAgentPerDay);
      const headcountGap = requiredHeadcount - current.headcount;

      if (headcountGap > 0) {
        const leadTime = wfmProjections.leadTimes.hiring + wfmProjections.leadTimes[`${tier}Training`];
        const launchWeeksAway = analysis.launchDate && analysis.launchDate !== "TBD"
          ? Math.ceil((new Date(analysis.launchDate) - Date.now()) / (7 * 86400000))
          : 8;

        analysis.wfmImpact.staffingRecommendations.push({
          team: TEAM_TYPES[team].name, tier: TIER_DEFINITIONS[tier].name,
          currentHeadcount: current.headcount, requiredHeadcount, gap: headcountGap,
          action: "Hire",
          urgency: leadTime >= launchWeeksAway ? "Critical" : leadTime >= launchWeeksAway - 2 ? "High" : "Medium",
          leadTimeWeeks: leadTime,
        });

        if (headcountGap > 0 && leadTime >= launchWeeksAway - 2) {
          analysis.wfmImpact.hiringNeeds.push({
            team: TEAM_TYPES[team].name, tier: TIER_DEFINITIONS[tier].name,
            positions: headcountGap,
            startHiringBy: _calculateDueDate(analysis.launchDate, -(leadTime * 7)),
            trainingCompleteBy: _calculateDueDate(analysis.launchDate, -7),
            reason: `${volumeIncrease} additional daily contacts projected`,
          });

          analysis.wfmImpact.leadTimeAlerts.push({
            type: "Hiring Urgency",
            severity: leadTime >= launchWeeksAway ? "Critical" : "High",
            message: `${headcountGap} ${tier} agents needed for ${TEAM_TYPES[team].name}. Lead time: ${leadTime} weeks. Launch in ~${launchWeeksAway} weeks.`,
            actionRequired: leadTime >= launchWeeksAway ? "Begin hiring IMMEDIATELY" : "Begin hiring process this week",
          });
        }

        const weeksOfTraining = headcountGap / wfmProjections.trainingCapacity[tier];
        analysis.wfmImpact.trainingPipeline.push({
          team: TEAM_TYPES[team].name, tier: TIER_DEFINITIONS[tier].name,
          newHires: headcountGap,
          trainingCapacityPerWeek: wfmProjections.trainingCapacity[tier],
          weeksRequired: Math.ceil(weeksOfTraining),
          recommendedStartDate: _calculateDueDate(analysis.launchDate, -(Math.ceil(weeksOfTraining) * 7 + 7)),
        });
      }
    });
  });
}

function _analyzeSierraFlows(analysis, sierraFlows, actionId) {
  if (!sierraFlows || sierraFlows.length === 0) return;

  const featureKeywords = analysis.features.flatMap((f) => f.name.toLowerCase().split(' ').filter((w) => w.length > 3));

  sierraFlows.forEach((flow) => {
    const flowKeywords = [...flow.intents, ...flow.name.toLowerCase().split(' ')];
    const relevance = flowKeywords.filter((k) => featureKeywords.some((fk) => k.includes(fk) || fk.includes(k))).length;

    if (relevance > 0) {
      if (relevance >= 2) {
        analysis.chatbotFlows.needsUpdate.push({
          ...flow, relevanceScore: relevance,
          updateReason: "High relevance to new product features",
          suggestedChanges: [
            `Update intents for ${analysis.productName} terminology`,
            "Review and update response templates",
            "Verify handoff queue assignments",
          ],
          priority: "High",
        });
      } else {
        analysis.chatbotFlows.canLeverage.push({ ...flow, relevanceScore: relevance, note: "Existing flow can handle related queries with minor updates" });
      }
    }
  });

  // New flows needed
  const existingFlowCategories = sierraFlows.map((f) => f.category.toLowerCase());
  analysis.features.forEach((feature) => {
    const category = _determineCategory(feature.name).toLowerCase();
    if (!existingFlowCategories.includes(category) && feature.complexity <= 5) {
      const exists = analysis.chatbotFlows.needsCreation.find((f) => f.category.toLowerCase() === category);
      if (!exists) {
        analysis.chatbotFlows.needsCreation.push({
          suggestedName: `${analysis.productName} - ${_determineCategory(feature.name)}`,
          category: _determineCategory(feature.name),
          suggestedType: feature.complexity <= 3 ? "faq" : "transactional",
          relatedFeatures: [feature.name],
          suggestedIntents: feature.name.toLowerCase().split(' ').filter((w) => w.length > 3),
          estimatedContainmentRate: feature.complexity <= 3 ? 0.75 : 0.55,
          handoffQueue: `${analysis.impactedTeams[0] || 'customer'}_tier1`,
          priority: "Medium",
        });
      }
    }
  });

  // Containment impact
  const totalContainment = sierraFlows.reduce((sum, f) => sum + f.containmentRate, 0) / sierraFlows.length;
  analysis.chatbotFlows.containmentImpact = {
    currentAvgContainment: (totalContainment * 100).toFixed(1),
    flowsImpacted: analysis.chatbotFlows.needsUpdate.length,
    newFlowsNeeded: analysis.chatbotFlows.needsCreation.length,
    projectedImpact: analysis.chatbotFlows.needsUpdate.length > 2 ? "Containment may drop 5-10% during transition" : "Minimal containment impact expected",
    recommendation: analysis.chatbotFlows.needsUpdate.length > 0 ? "Update flows 1-2 weeks before launch to allow testing" : "Monitor containment rates post-launch",
  };

  // Integration notes
  analysis.integrationNotes.sierra = [
    { type: "Flow Updates", action: `Update ${analysis.chatbotFlows.needsUpdate.length} existing flows`, details: "Review intent matching and response templates" },
    { type: "New Flows", action: `Create ${analysis.chatbotFlows.needsCreation.length} new conversation flows`, details: "Design flows for new product features" },
    { type: "Handoff Configuration", action: "Verify handoff queue mappings", details: "Ensure chatbot escalations route to correct teams" },
    { type: "Testing", action: "UAT in sandbox environment", details: "Test all modified flows before production deployment" },
  ];
}

module.exports = { analyzePRD };
