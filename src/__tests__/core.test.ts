import { describe, expect, it } from 'vitest';
import { ASSESSMENT_QUESTIONS, TOTAL_ASSESSMENT_SECTIONS } from '@/data/assessmentQuestions';
import { CAREER_CATALOGUE, CAREER_CATEGORIES } from '@/data/careerCatalogue';
import { OFFICIAL_TEAM_MEMBERS, SPIRITUAL_LEADERSHIP } from '@/data/officialTeam';
import { calculateRiasecResult } from '@/lib/riasecEngine';
import { hasAppointmentConflict } from '@/lib/utils';
import type { Appointment } from '@/types/domain';

describe('Official SDI Ummeed Team Profiles (Identity & Accuracy Rules)', () => {
  it('contains exactly 6 separate official team profiles with exact spellings', () => {
    expect(OFFICIAL_TEAM_MEMBERS.length).toBe(6);
    const names = OFFICIAL_TEAM_MEMBERS.map((m) => m.fullName);
    expect(names).toEqual([
      'Atik Bin Saad Quraishi',
      'Mohammed Khaja Moinuddin',
      'Mohammed Saif (Omer)',
      'Mohammed Ghouse Mohiuddin',
      'Mohammed Faiyaz',
      'Mohammed Ghouse',
    ]);
  });

  it('keeps Mohammed Ghouse Mohiuddin and Mohammed Ghouse strictly separate', () => {
    const mohiuddin = OFFICIAL_TEAM_MEMBERS.find((m) => m.fullName === 'Mohammed Ghouse Mohiuddin');
    const ghouse = OFFICIAL_TEAM_MEMBERS.find((m) => m.fullName === 'Mohammed Ghouse');

    expect(mohiuddin).toBeDefined();
    expect(ghouse).toBeDefined();
    expect(mohiuddin?.id).not.toBe(ghouse?.id);

    expect(mohiuddin?.qualification).toBe('MBA Finance');
    expect(mohiuddin?.currentProfessionalInfo).toContain('HSBC International Bank');

    expect(ghouse?.qualification).toBe('B.Tech in Artificial Intelligence and Machine Learning');
    expect(ghouse?.professionalDesignation).toBe('AI Engineer');
    expect(ghouse?.certification).toBe('Certified Career Counsellor');
  });

  it('records Spiritual Leadership reference accurately', () => {
    expect(SPIRITUAL_LEADERSHIP.name).toBe('Daa’i-e-Kabeer Maulana Hafiz Mohammed Shakir Noori');
    expect(SPIRITUAL_LEADERSHIP.title).toBe('Ameer, Sunni Dawate Islami');
    expect(SPIRITUAL_LEADERSHIP.credentials).toContain('MA, M.Ed.');
  });
});

describe('Career Assessment Engine (Holland RIASEC)', () => {
  it('has 12 balanced sections and 36 questions (6 per dimension)', () => {
    expect(TOTAL_ASSESSMENT_SECTIONS).toBe(12);
    expect(ASSESSMENT_QUESTIONS.length).toBe(36);
    const counts: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    for (const q of ASSESSMENT_QUESTIONS) counts[q.dimension] += 1;
    expect(counts).toEqual({ R: 6, I: 6, A: 6, S: 6, E: 6, C: 6 });
  });

  it('has at least 19 career profiles across 12 categories', () => {
    expect(CAREER_CATALOGUE.length).toBeGreaterThanOrEqual(19);
    expect(CAREER_CATEGORIES.length).toBe(12);
  });

  it('scores deterministically and ranks aligned careers highest', () => {
    const responses: Record<string, number> = {};
    for (const q of ASSESSMENT_QUESTIONS) {
      if (q.dimension === 'I' || q.dimension === 'C') responses[q.id] = 5;
      else if (q.dimension === 'R') responses[q.id] = 4;
      else responses[q.id] = 1;
    }

    const res = calculateRiasecResult('student-test', ASSESSMENT_QUESTIONS, responses, CAREER_CATALOGUE);
    expect(res.percentages.I).toBe(100);
    expect(res.percentages.C).toBe(100);
    expect(res.percentages.R).toBe(80);
    expect(res.topThreeCode).toBe('ICR');
    expect(res.matches.length).toBe(CAREER_CATALOGUE.length);
    expect(res.matches[0].matchPercentage).toBeGreaterThanOrEqual(res.matches[res.matches.length - 1].matchPercentage);
    expect(res.disclaimer.toLowerCase()).toContain('not a professional');
  });
});

describe('Appointment Double-Booking Conflict Prevention', () => {
  const existing: Appointment[] = [
    {
      id: 'apt-1',
      branchId: 'br-1',
      studentId: 's-1',
      studentName: 'Student 1',
      mentorId: 'm-1',
      mentorName: 'Mentor 1',
      scheduledStart: '2027-01-10T10:00:00+05:30',
      scheduledEnd: '2027-01-10T10:45:00+05:30',
      mode: 'online',
      topic: 'Initial Guidance',
      status: 'confirmed',
    },
  ];

  it('detects overlapping time slots for the same mentor', () => {
    expect(
      hasAppointmentConflict(
        existing,
        'm-1',
        '2027-01-10T10:30:00+05:30',
        '2027-01-10T11:15:00+05:30'
      )
    ).toBe(true);
  });

  it('allows adjacent non-overlapping slots and different mentors', () => {
    expect(
      hasAppointmentConflict(
        existing,
        'm-1',
        '2027-01-10T10:45:00+05:30',
        '2027-01-10T11:30:00+05:30'
      )
    ).toBe(false);

    expect(
      hasAppointmentConflict(
        existing,
        'm-2',
        '2027-01-10T10:00:00+05:30',
        '2027-01-10T10:45:00+05:30'
      )
    ).toBe(false);
  });
});
