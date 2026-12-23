import type { AssessmentQuestion } from '@/types/domain';

export const ASSESSMENT_OPTIONS = [
  { value: 1, label: 'Strongly Dislike' },
  { value: 2, label: 'Dislike' },
  { value: 3, label: 'Neutral / Unsure' },
  { value: 4, label: 'Like' },
  { value: 5, label: 'Strongly Like' },
] as const;

/**
 * 12 Balanced Sections × 3 Questions = 36 Questions
 * Exactly 6 questions per RIASEC dimension (R, I, A, S, E, C) for fair deterministic scoring.
 */
export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Section 1: Hands-On & Practical Activities
  { id: 'q01', sectionNumber: 1, sectionTitle: 'Hands-On & Practical Activities', prompt: 'Building, assembling, or repairing electronic gadgets, bikes, or mechanical tools.', dimension: 'R', weight: 1 },
  { id: 'q02', sectionNumber: 1, sectionTitle: 'Hands-On & Practical Activities', prompt: 'Conducting science experiments or testing how a material behaves in a lab.', dimension: 'I', weight: 1 },
  { id: 'q03', sectionNumber: 1, sectionTitle: 'Hands-On & Practical Activities', prompt: 'Sketching layouts, designing posters, or crafting visually appealing displays.', dimension: 'A', weight: 1 },

  // Section 2: Helping & Community Service
  { id: 'q04', sectionNumber: 2, sectionTitle: 'Helping & Community Service', prompt: 'Tutoring younger students or explaining a difficult concept until they understand it.', dimension: 'S', weight: 1 },
  { id: 'q05', sectionNumber: 2, sectionTitle: 'Helping & Community Service', prompt: 'Organizing a student committee, charity drive, or community event.', dimension: 'E', weight: 1 },
  { id: 'q06', sectionNumber: 2, sectionTitle: 'Helping & Community Service', prompt: 'Keeping accurate records, attendance sheets, or event budgets well organized.', dimension: 'C', weight: 1 },

  // Section 3: Technical & Field Exploration
  { id: 'q07', sectionNumber: 3, sectionTitle: 'Technical & Field Exploration', prompt: 'Visiting construction sites, solar farms, or engineering workshops to see real work.', dimension: 'R', weight: 1 },
  { id: 'q08', sectionNumber: 3, sectionTitle: 'Technical & Field Exploration', prompt: 'Solving complex math puzzles, logic riddles, or coding challenges.', dimension: 'I', weight: 1 },
  { id: 'q09', sectionNumber: 3, sectionTitle: 'Technical & Field Exploration', prompt: 'Writing stories, essays, poetry, or educational articles in your preferred language.', dimension: 'A', weight: 1 },

  // Section 4: Communication & Leadership
  { id: 'q10', sectionNumber: 4, sectionTitle: 'Communication & Leadership', prompt: 'Listening carefully to a friend who is worried and offering supportive encouragement.', dimension: 'S', weight: 1 },
  { id: 'q11', sectionNumber: 4, sectionTitle: 'Communication & Leadership', prompt: 'Giving a persuasive presentation or representing your class in a debate.', dimension: 'E', weight: 1 },
  { id: 'q12', sectionNumber: 4, sectionTitle: 'Communication & Leadership', prompt: 'Following structured checklists and double-checking details for complete accuracy.', dimension: 'C', weight: 1 },

  // Section 5: Applied Problem Solving
  { id: 'q13', sectionNumber: 5, sectionTitle: 'Applied Problem Solving', prompt: 'Operating technical equipment, instruments, or workshop machinery safely.', dimension: 'R', weight: 1 },
  { id: 'q14', sectionNumber: 5, sectionTitle: 'Applied Problem Solving', prompt: 'Researching why a health, environmental, or social trend happens using real data.', dimension: 'I', weight: 1 },
  { id: 'q15', sectionNumber: 5, sectionTitle: 'Applied Problem Solving', prompt: 'Designing clean digital interfaces, slides, or architectural floor plans.', dimension: 'A', weight: 1 },

  // Section 6: Care, Ethics & Organization
  { id: 'q16', sectionNumber: 6, sectionTitle: 'Care, Ethics & Organization', prompt: 'Working in a healthcare, wellness, or community welfare team to help families.', dimension: 'S', weight: 1 },
  { id: 'q17', sectionNumber: 6, sectionTitle: 'Care, Ethics & Organization', prompt: 'Pitching a new idea, project proposal, or small ethical business plan.', dimension: 'E', weight: 1 },
  { id: 'q18', sectionNumber: 6, sectionTitle: 'Care, Ethics & Organization', prompt: 'Working with spreadsheets, tables, accounting ledgers, or databases.', dimension: 'C', weight: 1 },

  // Section 7: Environment & Systems
  { id: 'q19', sectionNumber: 7, sectionTitle: 'Environment & Systems', prompt: 'Troubleshooting hardware faults, wiring issues, or network cables.', dimension: 'R', weight: 1 },
  { id: 'q20', sectionNumber: 7, sectionTitle: 'Environment & Systems', prompt: 'Reading non-fiction books or articles about science, history, or technology.', dimension: 'I', weight: 1 },
  { id: 'q21', sectionNumber: 7, sectionTitle: 'Environment & Systems', prompt: 'Producing educational videos, photography, or creative digital media.', dimension: 'A', weight: 1 },

  // Section 8: Collaboration & Responsibility
  { id: 'q22', sectionNumber: 8, sectionTitle: 'Collaboration & Responsibility', prompt: 'Mentoring new peers and helping them feel welcomed and confident.', dimension: 'S', weight: 1 },
  { id: 'q23', sectionNumber: 8, sectionTitle: 'Collaboration & Responsibility', prompt: 'Leading a group assignment and delegating tasks to finish on time.', dimension: 'E', weight: 1 },
  { id: 'q24', sectionNumber: 8, sectionTitle: 'Collaboration & Responsibility', prompt: 'Categorizing files, notes, and library resources so anyone can find them quickly.', dimension: 'C', weight: 1 },

  // Section 9: Making & Analyzing
  { id: 'q25', sectionNumber: 9, sectionTitle: 'Making & Analyzing', prompt: 'Learning skilled practical crafts such as carpentry, drafting, or precision lab setup.', dimension: 'R', weight: 1 },
  { id: 'q26', sectionNumber: 9, sectionTitle: 'Making & Analyzing', prompt: 'Analyzing charts, survey results, or scientific evidence before deciding.', dimension: 'I', weight: 1 },
  { id: 'q27', sectionNumber: 9, sectionTitle: 'Making & Analyzing', prompt: 'Finding original, imaginative ways to express heritage, culture, or values.', dimension: 'A', weight: 1 },

  // Section 10: Service & Governance
  { id: 'q28', sectionNumber: 10, sectionTitle: 'Service & Governance', prompt: 'Volunteering for literacy, mentoring, or community guidance initiatives.', dimension: 'S', weight: 1 },
  { id: 'q29', sectionNumber: 10, sectionTitle: 'Service & Governance', prompt: 'Negotiating calmly to reach fair agreements between different viewpoints.', dimension: 'E', weight: 1 },
  { id: 'q30', sectionNumber: 10, sectionTitle: 'Service & Governance', prompt: 'Reviewing policies, rules, or legal/financial documents for compliance.', dimension: 'C', weight: 1 },

  // Section 11: Real-World Work Preferences
  { id: 'q31', sectionNumber: 11, sectionTitle: 'Real-World Work Preferences', prompt: 'Preferring visible, tangible results that you can build, measure, or fix directly.', dimension: 'R', weight: 1 },
  { id: 'q32', sectionNumber: 11, sectionTitle: 'Real-World Work Preferences', prompt: 'Working independently on deep questions that require patience and curiosity.', dimension: 'I', weight: 1 },
  { id: 'q33', sectionNumber: 11, sectionTitle: 'Real-World Work Preferences', prompt: 'Having freedom to innovate rather than following the exact same routine every day.', dimension: 'A', weight: 1 },

  // Section 12: Future Direction & Impact
  { id: 'q34', sectionNumber: 12, sectionTitle: 'Future Direction & Impact', prompt: 'Measuring career success by how many people’s lives improve through your work.', dimension: 'S', weight: 1 },
  { id: 'q35', sectionNumber: 12, sectionTitle: 'Future Direction & Impact', prompt: 'Taking ownership of ambitious targets and motivating others toward them.', dimension: 'E', weight: 1 },
  { id: 'q36', sectionNumber: 12, sectionTitle: 'Future Direction & Impact', prompt: 'Creating reliable schedules, trackers, and financial plans that keep teams steady.', dimension: 'C', weight: 1 },
];

export const TOTAL_ASSESSMENT_SECTIONS = 12;
