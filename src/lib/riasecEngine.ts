import type {
  AssessmentQuestion,
  CareerMatch,
  CareerProfile,
  RiasecDimension,
  RiasecResult,
} from '@/types/domain';

export const RIASEC_DIMENSIONS: Record<
  RiasecDimension,
  { name: string; shortLabel: string; summary: string; strengths: string[]; color: string }
> = {
  R: {
    name: 'Realistic (Doers)',
    shortLabel: 'Realistic',
    summary: 'Hands-on, practical problem solving involving tools, systems, hardware, labs, or outdoor environments.',
    strengths: ['Practical execution', 'Technical troubleshooting', 'Physical & spatial coordination'],
    color: '#075B43',
  },
  I: {
    name: 'Investigative (Thinkers)',
    shortLabel: 'Investigative',
    summary: 'Analytical inquiry, research, science, mathematics, and understanding how complex systems work.',
    strengths: ['Analytical reasoning', 'Independent research', 'Evidence-based thinking'],
    color: '#123B66',
  },
  A: {
    name: 'Artistic (Creators)',
    shortLabel: 'Artistic',
    summary: 'Original expression through design, writing, media, communication, architecture, or creative strategy.',
    strengths: ['Visual & verbal creativity', 'Storytelling', 'Original concept design'],
    color: '#D6AD48',
  },
  S: {
    name: 'Social (Helpers)',
    shortLabel: 'Social',
    summary: 'Teaching, mentoring, counselling, healthcare, and community service that directly uplifts people.',
    strengths: ['Empathy & communication', 'Teaching & facilitation', 'Collaborative leadership'],
    color: '#0E7C5D',
  },
  E: {
    name: 'Enterprising (Persuaders)',
    shortLabel: 'Enterprising',
    summary: 'Leading teams, launching initiatives, negotiating, managing projects, and driving measurable impact.',
    strengths: ['Initiative & ownership', 'Public speaking', 'Strategic decision-making'],
    color: '#1B528C',
  },
  C: {
    name: 'Conventional (Organizers)',
    shortLabel: 'Conventional',
    summary: 'Structured systems, finance, accounting, data accuracy, operations, compliance, and administration.',
    strengths: ['Attention to detail', 'Process discipline', 'Data & financial accuracy'],
    color: '#64748B',
  },
};

export const ASSESSMENT_DISCLAIMER =
  'These results reflect self-reported interests and possible career exploration areas based on the Holland RIASEC model. They are not a professional psychological diagnosis or a guaranteed career outcome.';

/**
 * Deterministic RIASEC Scoring Algorithm
 * - Aggregates weighted Likert responses (1..5) per dimension
 * - Normalizes each dimension to 0..100 percentage against max possible weighted score
 * - Ranks top 3 dimensions deterministically (tie-broken by fixed RIASEC order)
 * - Computes weighted cosine-similarity / dot-product compatibility with career catalogue
 */
export function calculateRiasecResult(
  studentId: string,
  questions: AssessmentQuestion[],
  responses: Record<string, number>,
  careers: CareerProfile[]
): RiasecResult {
  const orderedDims: RiasecDimension[] = ['R', 'I', 'A', 'S', 'E', 'C'];
  const rawScores: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const maxPossible: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const q of questions) {
    maxPossible[q.dimension] += 5 * q.weight;
    const answer = responses[q.id];
    if (typeof answer === 'number' && answer >= 1 && answer <= 5) {
      rawScores[q.dimension] += answer * q.weight;
    }
  }

  const percentages: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const dim of orderedDims) {
    percentages[dim] =
      maxPossible[dim] > 0 ? Math.round((rawScores[dim] / maxPossible[dim]) * 100) : 0;
  }

  const topThree = [...orderedDims]
    .sort((a, b) => percentages[b] - percentages[a])
    .slice(0, 3);
  const topThreeCode = topThree.join('');

  // Cosine similarity between student's normalized vector and each career's RIASEC weights
  const matches: CareerMatch[] = careers
    .map((career) => {
      let dot = 0;
      let studentNormSq = 0;
      let careerNormSq = 0;
      const alignedDims: RiasecDimension[] = [];

      for (const dim of orderedDims) {
        const sVal = percentages[dim] / 100;
        const cVal = career.weights[dim] ?? 0;
        dot += sVal * cVal;
        studentNormSq += sVal * sVal;
        careerNormSq += cVal * cVal;
        if (cVal >= 0.5 && topThree.includes(dim)) {
          alignedDims.push(dim);
        }
      }

      const denom = Math.sqrt(studentNormSq) * Math.sqrt(careerNormSq);
      const similarity = denom > 0 ? dot / denom : 0;
      const matchPercentage = Math.min(99, Math.max(15, Math.round(similarity * 100)));

      const reason =
        alignedDims.length > 0
          ? `Strong alignment with your top interest areas: ${alignedDims
              .map((d) => RIASEC_DIMENSIONS[d].shortLabel)
              .join(', ')}.`
          : `Complements your overall profile (${topThreeCode}) through transferable skills.`;

      return {
        career,
        matchPercentage,
        reason,
        rank: 0,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage || a.career.title.localeCompare(b.career.title))
    .map((m, idx) => ({ ...m, rank: idx + 1 }));

  const explanation = `Your top three interest dimensions are ${topThree
    .map((d) => `${RIASEC_DIMENSIONS[d].name} (${percentages[d]}%)`)
    .join(', ')}. Exploring careers that combine these traits—alongside your academic strengths and guidance from an SDI Ummeed mentor—can help you build a realistic, rewarding pathway.`;

  return {
    id: `res-${Date.now()}`,
    studentId,
    scores: rawScores,
    percentages,
    topThree,
    topThreeCode,
    explanation,
    disclaimer: ASSESSMENT_DISCLAIMER,
    calculatedAt: new Date().toISOString(),
    matches,
  };
}
