type PayerConfig = {
  [key: string]: {
    [key: string]: 'call' | 'form'
  }
}

const PAYER_MAP: PayerConfig = {
  'Aetna': {
    'Premium PPO': 'call',
    'Standard PPO': 'call'
  },
  'UnitedHealth': {
    'Choice Plus': 'form',
    'Navigate': 'form'
  },
  'Blue Cross': {
    'Plan A': 'call',
    'Plan B': 'form'
  }
} as const

export const getSubmissionType = (insurance: string, plan: string): 'call' | 'form' => {
  return PAYER_MAP[insurance]?.[plan] || 'form' // default to form if not found
}

export const getSubmissionLabel = (type: 'call' | 'form') => ({
  buttonText: type === 'call' ? 'Initiate Call' : 'Submit Form',
  loadingText: type === 'call' ? 'Initiating call' : 'Submitting form',
  successText: type === 'call' ? 'Call initiated' : 'Form submitted',
  errorText: type === 'call' ? 'Failed to initiate call' : 'Failed to submit form'
}) 