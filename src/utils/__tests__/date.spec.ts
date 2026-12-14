import { formatTimestamp, timestampToDate } from '@/utils/date'

function toTimestamp(date: Date): number {
  return date.getTime() / 1000
}

describe('timestampToDate', () => {
  it('should convert a timestamp in seconds to a Date', () => {
    expect(timestampToDate(1625659200).toISOString()).toBe('2021-07-07T12:00:00.000Z')
  })
})

describe('formatTimestamp', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 11, 13, 12, 0))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('should display today with the time', () => {
    expect(formatTimestamp(toTimestamp(new Date(2026, 11, 13, 9, 30)))).toBe("Aujourd'hui à 09:30")
  })

  it('should display yesterday with the time', () => {
    expect(formatTimestamp(toTimestamp(new Date(2026, 11, 12, 18, 5)))).toBe('Hier à 18:05')
  })

  it('should display yesterday for a message sent just before midnight', () => {
    jest.setSystemTime(new Date(2026, 11, 13, 0, 10))

    expect(formatTimestamp(toTimestamp(new Date(2026, 11, 12, 23, 55)))).toBe('Hier à 23:55')
  })

  it('should display yesterday across a month boundary', () => {
    jest.setSystemTime(new Date(2026, 11, 1, 12, 0))

    expect(formatTimestamp(toTimestamp(new Date(2026, 10, 30, 8, 0)))).toBe('Hier à 08:00')
  })

  it('should display the full date with the time for older dates', () => {
    expect(formatTimestamp(toTimestamp(new Date(2026, 11, 11, 14, 0)))).toBe(
      'Le 11/12/2026 à 14:00',
    )
  })
})
