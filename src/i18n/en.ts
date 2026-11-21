export const en = {
  appName: 'Work-Day Tracker',

  // fixed copy
  disclaimer:
    'This is a personal tracking tool, not legal advice. Your real limit is written in the supplement to your residence permit. Both you and your employer are responsible for staying within the limit. If in doubt, ask the International Office or the Ausländerbehörde.',
  overLimit: 'This would exceed your limit by {n} days. You need consent from the Ausländerbehörde.',
  forecastInsufficient: 'Not enough data for a forecast',
  selfEmploymentHint: 'Self-employment and freelance work need a separate permit and are not tracked here.',
  saveFailed: 'Could not save to this browser. Export your data.',

  // navigation
  navHome: 'Home',
  navHistory: 'History',
  navWhatIf: 'What if',
  navSettings: 'Settings',

  // home
  homeYearTitle: 'Days left in {year}',
  homeRemainingFull: '{n} days left',
  homeRemainingHalves: '({n} half-days)',
  homeUsed: 'Used',
  homeLeft: 'Left',
  homeLimit: 'Limit',
  homeOverLimit: 'You are over your limit by {n} days.',
  warning80: 'You have used 80% of your limit.',
  warning95: 'You have used 95% of your limit.',
  halfDaysUnit: '{n} half-days',
  daysUnit: '{n} days',

  // forecast
  forecastTitle: 'Forecast',
  forecastNone: 'No work logged yet',
  forecastBeyondYear: 'The limit should last until the end of the year',
  forecastDate: 'At this pace your limit runs out around {date}',
  forecastExhausted: 'Your limit is used up for this year',

  // entry types
  typeWork: 'Regular work',
  typeVoluntaryInternship: 'Voluntary internship',
  typeMandatoryInternship: 'Mandatory internship (part of your studies, not counted)',
  typeUniversityAssistant: 'Student assistant at the university (not counted)',

  // history
  historyTitle: 'History',
  historyEmpty: 'No entries yet.',
  historyEdit: 'Edit',
  historyDelete: 'Delete',
  historyDeleteConfirm: 'Delete this entry?',
  historyCounted: '{n} days counted',
  historyNotCounted: 'Not counted',
  historyYearTotal: '{year}: {n} days',

  // entry form
  formAddTitle: 'Add entry',
  formEditTitle: 'Edit entry',
  formType: 'Type',
  formStartDate: 'From',
  formEndDate: 'To',
  formWeekdays: 'Weekdays',
  formHours: 'Hours per day',
  formEmployer: 'Employer (optional)',
  formSave: 'Save',
  formCancel: 'Cancel',
  formErrorBadDate: 'Enter a valid date.',
  formErrorEndBeforeStart: 'The end date is before the start date.',
  formErrorNoWeekdays: 'Choose at least one weekday.',
  formErrorBadHours: 'Hours per day must be more than 0 and at most 24.',
  formErrorNoMatchingDays: 'None of the chosen weekdays falls in this period.',
  formImpact: 'Impact on {year}: {before} to {after} half-days',
  formThreshold80: 'This entry takes you past 80% of your limit.',
  formThreshold95: 'This entry takes you past 95% of your limit.',
  weekdayMon: 'Mon',
  weekdayTue: 'Tue',
  weekdayWed: 'Wed',
  weekdayThu: 'Thu',
  weekdayFri: 'Fri',
  weekdaySat: 'Sat',
  weekdaySun: 'Sun',

  // what if
  whatIfTitle: 'What if',
  whatIfIntro: 'Plan a period and see how it changes your count. Nothing is saved.',
  whatIfNow: 'Now',
  whatIfAfter: 'After',
  whatIfFits: 'This fits within your limit. {n} days would be left.',
  whatIfFitsExact: 'This uses exactly your limit. 0 days would be left.',
  whatIfAddToHistory: 'Add to history',

  // settings
  settingsTitle: 'Settings',
  settingsLimit: 'Yearly limit (full days)',
  settingsLimitHint: 'Check the supplement to your residence permit. The default is 140 days.',
  settingsLimitError: 'Enter a whole number from 1 to 366.',
  settingsSave: 'Save',
  settingsExport: 'Export data',
  settingsImport: 'Import data',
  settingsImportConfirm: 'Importing replaces all data in this browser. Continue?',
  settingsImportDone: 'Data imported.',
  settingsClose: 'Close',

  // import errors
  importNotJson: 'The file is not valid JSON.',
  importNotObject: 'The file is not a wocounter export.',
  importVersion: 'Unsupported data version.',
  importSettings: 'Settings are missing or invalid.',
  importLimitDays: 'The day limit must be a whole number from 1 to 366.',
  importEntries: 'The entry list is missing or invalid.',
  importEntry: 'Entry {n} is malformed.',
  importDuplicateId: 'Entry {n} has a duplicate id.',
  importBadDate: 'Entry {n} has an invalid date.',
  importEndBeforeStart: 'Entry {n} has an invalid date range.',
  importNoWeekdays: 'Entry {n} has invalid weekdays.',
  importBadHours: 'Entry {n} has invalid hours per day.',
  importNoMatchingDays: 'Entry {n} has no matching days.',
} as const
