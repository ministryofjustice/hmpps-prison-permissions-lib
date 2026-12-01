import type { Request } from 'express'
import { getPrisonerNumberFrom, getPrisonerNumberFromPath } from './getPrisonerNumberFunction'

describe('Get prisoner number helpers', () => {
  describe('getPrisonerNumberFrom', () => {
    it('should get prisoner number from path params in preference over query string', () => {
      expect(
        getPrisonerNumberFrom({
          params: { prisonerNumber: 'A1234AA' },
          query: { prisonerNumber: 'B1234BB' },
        } as unknown as Request),
      ).toEqual('A1234AA')
    })

    it('should get prisoner number from query string when not in path params', () => {
      expect(getPrisonerNumberFrom({ params: {}, query: { prisonerNumber: 'A1234AA' } } as unknown as Request)).toEqual(
        'A1234AA',
      )
    })

    it.each([
      { scenario: 'empty in the query string', query: { prisonerNumber: '' } },
      { scenario: 'repeated in the query string', query: { prisonerNumber: ['A1234AA', 'B1234BB'] } },
      { scenario: 'not set', query: {} },
    ])('should return undefined when prisoner number is $scenario', ({ query }) => {
      expect(getPrisonerNumberFrom({ params: {}, query } as Request)).toBeUndefined()
    })
  })

  describe('getPrisonerNumberFromPath', () => {
    it('should get prisoner number from path params', () => {
      expect(getPrisonerNumberFromPath({ params: { prisonerNumber: 'A1234AA' } } as unknown as Request)).toEqual(
        'A1234AA',
      )
    })

    it('should fail when prisoner number is not in path params', () => {
      expect(() => getPrisonerNumberFromPath({ params: {} } as Request)).toThrow('Usage error')
    })
  })
})
