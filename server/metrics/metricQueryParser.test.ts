import MetricQueryParser from './metricQueryParser'

describe('MetricQueryParser', () => {
  const parser = new MetricQueryParser()

  const validQuery = {
    metricId: 'battery-percentage',
    activationId: '12345',
    from: '2026-12-03T10:00',
    to: '2026-12-03T11:00',
    period: 'PT5M',
  }

  it('should parse a valid metric query', () => {
    expect(parser.parse(validQuery)).toEqual({
      ok: true,
      data: {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
        period: 'PT5M',
      },
    })
  })

  it('should support second-level precision', () => {
    expect(
      parser.parse({
        ...validQuery,
        from: '2026-12-03T10:00:15',
        to: '2026-12-03T11:00:45',
      }),
    ).toEqual({
      ok: true,
      data: {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:15.000Z',
        to: '2026-12-03T11:00:45.000Z',
        period: 'PT5M',
      },
    })
  })

  it('should support a query without a sampling period', () => {
    const { period, ...query } = validQuery

    expect(parser.parse(query)).toEqual({
      ok: true,
      data: {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
      },
    })
  })

  it('should omit an empty sampling period', () => {
    expect(
      parser.parse({
        ...validQuery,
        period: '',
      }),
    ).toEqual({
      ok: true,
      data: {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
      },
    })
  })

  it('should trim the activation ID and metric ID', () => {
    expect(
      parser.parse({
        ...validQuery,
        activationId: ' 12345 ',
        metricId: ' battery-percentage ',
      }),
    ).toEqual({
      ok: true,
      data: {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
        period: 'PT5M',
      },
    })
  })

  describe('required parameters', () => {
    it('should return errors for all missing required parameters', () => {
      expect(parser.parse({})).toEqual({
        ok: false,
        error: {
          metricId: 'Enter a valid metric ID',
          activationId: 'Enter a valid activation ID',
          from: 'Enter a valid from date',
          to: 'Enter a valid to date',
        },
      })
    })

    it('should return errors for all empty required parameters', () => {
      expect(
        parser.parse({
          metricId: '',
          activationId: '',
          from: '',
          to: '',
          period: '',
        }),
      ).toEqual({
        ok: false,
        error: {
          metricId: 'Enter a valid metric ID',
          activationId: 'Enter a valid activation ID',
          from: 'Enter a valid from date',
          to: 'Enter a valid to date',
        },
      })
    })
  })

  describe('from date', () => {
    it.each([
      undefined,
      '',
      'invalid',
      '03/12/2026',
      '2026-12-03',
      '2026-02-30T10:00',
      '2026-13-03T10:00',
      '2026-12-03T25:00',
      '2026-12-03T10:60',
      '2026-12-03T10:00:60',
      '2026-12-03T10:00:00Z',
      ['2026-12-03T10:00'],
      { value: '2026-12-03T10:00' },
    ])('should reject an invalid from date: %p', from => {
      expect(
        parser.parse({
          ...validQuery,
          from,
        }),
      ).toEqual({
        ok: false,
        error: {
          from: 'Enter a valid from date',
        },
      })
    })
  })

  describe('to date', () => {
    it.each([
      undefined,
      '',
      'invalid',
      '03/12/2026',
      '2026-12-03',
      '2026-02-30T11:00',
      '2026-13-03T11:00',
      '2026-12-03T25:00',
      '2026-12-03T11:60',
      '2026-12-03T11:00:60',
      '2026-12-03T11:00:00Z',
      ['2026-12-03T11:00'],
      { value: '2026-12-03T11:00' },
    ])('should reject an invalid to date: %p', to => {
      expect(
        parser.parse({
          ...validQuery,
          to,
        }),
      ).toEqual({
        ok: false,
        error: {
          to: 'Enter a valid to date',
        },
      })
    })
  })

  describe('date range', () => {
    it('should reject a to date before the from date', () => {
      expect(
        parser.parse({
          ...validQuery,
          to: '2026-12-03T09:00',
        }),
      ).toEqual({
        ok: false,
        error: {
          to: 'To date must be after from date',
        },
      })
    })

    it('should reject identical from and to dates', () => {
      expect(
        parser.parse({
          ...validQuery,
          to: validQuery.from,
        }),
      ).toEqual({
        ok: false,
        error: {
          to: 'To date must be after from date',
        },
      })
    })

    it('should reject equivalent timestamps with different precision', () => {
      expect(
        parser.parse({
          ...validQuery,
          from: '2026-12-03T10:00',
          to: '2026-12-03T10:00:00',
        }),
      ).toEqual({
        ok: false,
        error: {
          to: 'To date must be after from date',
        },
      })
    })

    it('should accept a date range of one second', () => {
      expect(
        parser.parse({
          ...validQuery,
          from: '2026-12-03T10:00:00',
          to: '2026-12-03T10:00:01',
        }).ok,
      ).toBe(true)
    })

    it('should accept a date range spanning multiple days', () => {
      expect(
        parser.parse({
          ...validQuery,
          to: '2026-12-04T11:00',
        }).ok,
      ).toBe(true)
    })

    it('should accept a valid leap day', () => {
      expect(
        parser.parse({
          ...validQuery,
          from: '2028-02-29T10:00',
          to: '2028-03-01T10:00',
        }).ok,
      ).toBe(true)
    })

    it('should reject a leap day in a non-leap year', () => {
      expect(
        parser.parse({
          ...validQuery,
          from: '2026-02-29T10:00',
        }),
      ).toEqual({
        ok: false,
        error: {
          from: 'Enter a valid from date',
        },
      })
    })
  })

  describe('activation ID', () => {
    it.each([undefined, '', '   ', 'abc', '123.45', '-123', '123 456', ['12345'], { value: '12345' }])(
      'should reject an invalid activation ID: %p',
      activationId => {
        expect(
          parser.parse({
            ...validQuery,
            activationId,
          }),
        ).toEqual({
          ok: false,
          error: {
            activationId: 'Enter a valid activation ID',
          },
        })
      },
    )

    it('should preserve the activation ID as a string', () => {
      const result = parser.parse({
        ...validQuery,
        activationId: '9007199254740993',
      })

      expect(result).toEqual({
        ok: true,
        data: expect.objectContaining({
          activationId: '9007199254740993',
        }),
      })
    })
  })

  describe('metric ID', () => {
    it.each([undefined, '', '   ', ['battery-percentage'], { value: 'battery-percentage' }])(
      'should reject an invalid metric ID: %p',
      metricId => {
        expect(
          parser.parse({
            ...validQuery,
            metricId,
          }),
        ).toEqual({
          ok: false,
          error: {
            metricId: 'Enter a valid metric ID',
          },
        })
      },
    )
  })

  describe('period', () => {
    it.each(['PT1M', 'PT5M', 'PT15M', 'PT30M', 'PT1H'])('should accept a supported period: %s', period => {
      expect(
        parser.parse({
          ...validQuery,
          period,
        }),
      ).toEqual({
        ok: true,
        data: expect.objectContaining({
          period,
        }),
      })
    })

    it.each(['invalid', 'PT30S', 'PT2M', 'PT0S', 'PT-1M', ' ', ['PT5M'], { value: 'PT5M' }])(
      'should reject an unsupported period: %p',
      period => {
        expect(
          parser.parse({
            ...validQuery,
            period,
          }),
        ).toEqual({
          ok: false,
          error: {
            period: 'Enter a valid period',
          },
        })
      },
    )
  })

  it('should ignore unrelated query parameters', () => {
    expect(
      parser.parse({
        ...validQuery,
        unrelated: 'value',
      }),
    ).toEqual(parser.parse(validQuery))
  })
})
