import { describe, it, expect } from 'vitest';
import { calculateSynergyScore } from '../synergy';

describe('calculateSynergyScore()', () => {
  it('returns baseline score when given minimal inputs', () => {
    const result = calculateSynergyScore({});
    expect(result.score).toBeGreaterThanOrEqual(50);
    expect(result.label).toBeDefined();
    expect(result.matchTier).toBeDefined();
  });

  it('awards +25 points for fulfilling an open vacant role', () => {
    const candidate = {
      candidateRole: 'Computer Vision Specialist',
      squadVacantRoles: ['Computer Vision Specialist', 'UI Designer'],
    };
    const result = calculateSynergyScore(candidate);
    expect(result.breakdown.roleFit).toBe(25);
    expect(result.reasons.some((r) => r.includes('Directly fulfills vacant squad position'))).toBe(true);
  });

  it('rewards skill complementarity when candidate brings novel skills', () => {
    const params = {
      candidateSkills: ['PyTorch', 'ROS2', 'OpenCV', 'C++'],
      squadExistingSkills: ['React', 'Django', 'Tailwind'],
    };
    const result = calculateSynergyScore(params);
    expect(result.breakdown.complementarity).toBe(20); // 4 skills * 5 pts = 20 pts (max)
    expect(result.complementarySkills.length).toBe(4);
  });

  it('awards shared stack foundation points for common collaboration tools', () => {
    const params = {
      candidateSkills: ['React', 'Python', 'Docker'],
      squadExistingSkills: ['React', 'Python'],
    };
    const result = calculateSynergyScore(params);
    expect(result.breakdown.sharedFoundation).toBeGreaterThanOrEqual(4);
    expect(result.sharedSkills).toEqual(['React', 'Python']);
  });

  it('awards reliability bonus for top track records (>=95%)', () => {
    const highRel = calculateSynergyScore({ candidateReliability: 98 });
    expect(highRel.breakdown.reliability).toBe(10);

    const midRel = calculateSynergyScore({ candidateReliability: 88 });
    expect(midRel.breakdown.reliability).toBe(5);

    const lowRel = calculateSynergyScore({ candidateReliability: 70 });
    expect(lowRel.breakdown.reliability).toBe(0);
  });

  it('awards +5 points when candidate fulfills SIH female quota requirement', () => {
    const quotaMet = calculateSynergyScore({
      candidateGender: 'female',
      squadNeedsFemaleQuota: true,
    });
    expect(quotaMet.breakdown.quotaBonus).toBe(5);
    expect(quotaMet.reasons.some((r) => r.includes('female representation quota'))).toBe(true);

    const quotaNotApplicable = calculateSynergyScore({
      candidateGender: 'male',
      squadNeedsFemaleQuota: true,
    });
    expect(quotaNotApplicable.breakdown.quotaBonus).toBe(0);
  });

  it('applies saturation penalty when candidate has redundant skills and no role vacancy match', () => {
    const redundant = calculateSynergyScore({
      candidateRole: 'Frontend Dev',
      candidateSkills: ['React', 'Tailwind'],
      squadVacantRoles: ['Hardware Engineer'],
      squadExistingSkills: ['React', 'Tailwind', 'CSS'],
    });
    expect(redundant.breakdown.saturationPenalty).toBe(-10);
    expect(redundant.reasons.some((r) => r.includes('Redundant skill overlap'))).toBe(true);
  });

  it('correctly clamps score between 15 and 99', () => {
    // Exceptional candidate maxing all criteria
    const dreamCandidate = calculateSynergyScore({
      candidateRole: 'AI Lead',
      candidateSkills: ['PyTorch', 'ROS2', 'CUDA', 'LangChain', 'Python'],
      candidateGender: 'female',
      candidateReliability: 99,
      squadVacantRoles: ['AI Lead'],
      squadExistingSkills: ['Python', 'Docker'],
      squadNeedsFemaleQuota: true,
    });
    expect(dreamCandidate.score).toBeLessThanOrEqual(99);
    expect(dreamCandidate.matchTier).toBe('platinum');
    expect(dreamCandidate.label).toBe('Outstanding Synergy');
  });
});
