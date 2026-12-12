/**
 * ============================================================================
 * CrewX Synergy Match Algorithm
 * ============================================================================
 * 
 * Formula Overview:
 *   Synergy Score = Base Score (50)
 *                 + Vacant Role Fit Bonus (up to +25)
 *                 + Skill Complementarity Bonus (up to +20)
 *                 + Shared Tech Foundation Bonus (up to +5)
 *                 + Delivery Reliability Factor (up to +10)
 *                 + Quota / Diversity Incentive (up to +5)
 *                 - Role Over-Saturation Penalty (-10)
 * 
 *   Clamped: [15, 99] (never 100% to reflect real-world team variability).
 * 
 * Factor Details:
 * 1. Vacant Role Fit (+25 pts):
 *    Candidate's primary role matches an open vacancy in the squad.
 * 
 * 2. Skill Complementarity (+5 pts each, max +20 pts):
 *    Candidate brings tech stack skills the squad currently lacks.
 * 
 * 3. Shared Tech Foundation (+2.5 pts each, max +5 pts):
 *    Common language/tools enabling smooth communication and code review.
 * 
 * 4. Delivery Reliability (+10 pts for >=95%, +5 pts for >=85%):
 *    Peer-verified completion history and reliability rating.
 * 
 * 5. Quota Incentive (+5 pts):
 *    Fulfills regulatory team criteria (e.g., SIH female member quota).
 * ============================================================================
 */

/**
 * Calculates match percentage and compatibility breakdown.
 * 
 * @param {Object} params
 * @param {string[]} [params.candidateSkills=[]] - Array of skills candidate possesses
 * @param {string} [params.candidateRole=''] - Candidate's primary technical role
 * @param {string} [params.candidateGender] - Optional candidate gender for quota checks
 * @param {number} [params.candidateReliability=90] - Peer reliability score (0-100)
 * @param {string[]} [params.squadExistingSkills=[]] - Current skills of all squad members
 * @param {string[]} [params.squadVacantRoles=[]] - Roles currently vacant in the squad
 * @param {boolean} [params.squadNeedsFemaleQuota=false] - Whether squad needs female member
 * 
 * @returns {Object} { score, label, matchTier, breakdown, complementarySkills, sharedSkills, reasons }
 */
export function calculateSynergyScore({
  candidateSkills = [],
  candidateRole = '',
  candidateGender = '',
  candidateReliability = 90,
  squadExistingSkills = [],
  squadVacantRoles = [],
  squadNeedsFemaleQuota = false,
} = {}) {
  let score = 50; // Neutral baseline
  const reasons = [];
  const breakdown = {
    baseline: 50,
    roleFit: 0,
    complementarity: 0,
    sharedFoundation: 0,
    reliability: 0,
    quotaBonus: 0,
    saturationPenalty: 0,
  };

  // Normalize string helpers
  const cleanStr = (s) => (s ? String(s).trim().toLowerCase() : '');
  const candidateSkillsNorm = candidateSkills.map(cleanStr).filter(Boolean);
  const squadSkillsNorm = squadExistingSkills.map(cleanStr).filter(Boolean);
  const vacantRolesNorm = squadVacantRoles.map(cleanStr).filter(Boolean);
  const roleNorm = cleanStr(candidateRole);

  // 1. Vacant Role Fit (+25%)
  const isDirectRoleMatch =
    roleNorm &&
    vacantRolesNorm.some(
      (vacant) => vacant.includes(roleNorm) || roleNorm.includes(vacant)
    );

  if (isDirectRoleMatch) {
    breakdown.roleFit = 25;
    score += 25;
    reasons.push(`Directly fulfills vacant squad position: "${candidateRole}"`);
  } else {
    breakdown.roleFit = 0;
  }

  // 2. Skill Complementarity (+5 per novel skill, max +20)
  const complementarySkills = candidateSkills.filter((s) => {
    const sNorm = cleanStr(s);
    return !squadSkillsNorm.some((sq) => sq === sNorm || sq.includes(sNorm));
  });

  if (complementarySkills.length > 0) {
    const compScore = Math.min(20, complementarySkills.length * 5);
    breakdown.complementarity = compScore;
    score += compScore;
    reasons.push(
      `Adds ${complementarySkills.length} new skill(s) to squad: ${complementarySkills
        .slice(0, 3)
        .join(', ')}`
    );
  }

  // 3. Shared Tech Foundation (+2.5 per overlap, max +5)
  const sharedSkills = candidateSkills.filter((s) => {
    const sNorm = cleanStr(s);
    return squadSkillsNorm.some((sq) => sq === sNorm);
  });

  if (sharedSkills.length > 0) {
    const sharedScore = Math.min(5, Math.round(sharedSkills.length * 2.5));
    breakdown.sharedFoundation = sharedScore;
    score += sharedScore;
    reasons.push(`Shared stack synergy on ${sharedSkills.slice(0, 2).join(' & ')}`);
  }

  // 4. Delivery Reliability (+10% for >=95, +5% for >=85)
  if (candidateReliability >= 95) {
    breakdown.reliability = 10;
    score += 10;
    reasons.push(`Outstanding delivery reliability (${candidateReliability}%)`);
  } else if (candidateReliability >= 85) {
    breakdown.reliability = 5;
    score += 5;
  }

  // 5. Quota / Regulatory Incentive (+5)
  if (squadNeedsFemaleQuota && cleanStr(candidateGender) === 'female') {
    breakdown.quotaBonus = 5;
    score += 5;
    reasons.push('Fulfills mandatory Smart India Hackathon female representation quota');
  }

  // 6. Over-saturation penalty (e.g. candidate has no new skills and no role vacancy)
  if (complementarySkills.length === 0 && vacantRolesNorm.length > 0 && breakdown.roleFit === 0) {
    breakdown.saturationPenalty = -10;
    score -= 10;
    reasons.push('Redundant skill overlap with existing members');
  }

  // Clamp final score between [15, 99]
  const finalScore = Math.max(15, Math.min(99, Math.round(score)));

  // Tier classification
  let label = 'Good Match';
  let matchTier = 'silver';
  if (finalScore >= 90) {
    label = 'Outstanding Synergy';
    matchTier = 'platinum';
  } else if (finalScore >= 80) {
    label = 'High Compatibility';
    matchTier = 'gold';
  } else if (finalScore >= 65) {
    label = 'Solid Fit';
    matchTier = 'silver';
  } else {
    label = 'Low Synergy';
    matchTier = 'bronze';
  }

  return {
    score: finalScore,
    label,
    matchTier,
    breakdown,
    complementarySkills,
    sharedSkills,
    reasons,
  };
}
