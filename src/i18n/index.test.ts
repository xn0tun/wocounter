import { describe, expect, it } from 'vitest'
import { en } from './en'
import { t } from './index'

describe('t', () => {
  it('fills placeholders', () => {
    expect(t('overLimit', { n: 3 })).toBe(
      'This would exceed your limit by 3 days. You need consent from the Ausländerbehörde.',
    )
  })
  it('leaves unknown placeholders untouched', () => {
    expect(t('overLimit', { x: 1 })).toBe(en.overLimit)
    expect(t('overLimit')).toContain('{n}')
  })
  it('has the fixed copy verbatim', () => {
    expect(en.disclaimer).toBe(
      'This is a personal tracking tool, not legal advice. Your real limit is written in the supplement to your residence permit. Both you and your employer are responsible for staying within the limit. If in doubt, ask the International Office or the Ausländerbehörde.',
    )
    expect(en.forecastInsufficient).toBe('Not enough data for a forecast')
    expect(en.selfEmploymentHint).toBe('Self-employment and freelance work need a separate permit and are not tracked here.')
    expect(en.saveFailed).toBe('Could not save to this browser. Export your data.')
  })
  it('has the entry type labels', () => {
    expect([en.typeWork, en.typeVoluntaryInternship, en.typeMandatoryInternship, en.typeUniversityAssistant]).toEqual([
      'Regular work',
      'Voluntary internship',
      'Mandatory internship (part of your studies, not counted)',
      'Student assistant at the university (not counted)',
    ])
  })
})
