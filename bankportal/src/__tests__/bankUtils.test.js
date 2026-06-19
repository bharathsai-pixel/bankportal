import { calculateEmi, validateEmail } from '../utils/bankUtils'

test('validates email addresses', () => {
  expect(validateEmail('student@bankportal.edu')).toBe(true)
  expect(validateEmail('student')).toBe(false)
})

test('calculates EMI for a loan', () => {
  expect(calculateEmi(450000, 9.2, 5)).toBeGreaterThan(9000)
})
