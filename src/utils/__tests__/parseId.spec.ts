import { parseId } from '@/utils/parseId'

describe('parseId', () => {
  it('should return the id as a number', () => {
    expect(parseId('12')).toBe(12)
  })

  it.each([undefined, '', 'abc', '1a', '-1', ['1', '2']])(
    'should return null for the invalid value %p',
    (param) => {
      expect(parseId(param)).toBeNull()
    },
  )
})
