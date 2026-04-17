// Hardcoded sample data for Demo Mode — mirrors the shape of ParsedResponse from the backend

const MONTH = '2024-03'

function t(id, date, description, amount, type, category, flagged = false, rawCategory = null) {
  return { id, date, description, amount, type, category, flagged, rawCategory }
}

export const mockTransactions = [
  // ---- INCOME ----
  t('i1',  `${MONTH}-01`, 'DIRECT DEPOSIT - ACME CORP PAYROLL',         3200.00, 'INCOME', 'Paycheck / Direct Deposit'),
  t('i2',  `${MONTH}-15`, 'DIRECT DEPOSIT - ACME CORP PAYROLL',         3200.00, 'INCOME', 'Paycheck / Direct Deposit'),
  t('i3',  `${MONTH}-07`, 'STRIPE PAYMENT - FREELANCE INVOICE #042',     850.00, 'INCOME', 'Freelance / Contract'),
  t('i4',  `${MONTH}-12`, 'ZELLE FROM ALEX MORGAN',                      150.00, 'INCOME', 'Transfer In'),
  t('i5',  `${MONTH}-22`, 'IRS TAX REFUND',                              420.00, 'INCOME', 'Refund'),

  // ---- FOOD & DINING ----
  t('e1',  `${MONTH}-02`, "MCDONALD'S #4821",                             8.75, 'EXPENSE', 'Food & Dining'),
  t('e2',  `${MONTH}-03`, 'STARBUCKS #00291',                              6.50, 'EXPENSE', 'Food & Dining'),
  t('e3',  `${MONTH}-05`, 'CHIPOTLE MEXICAN GRILL',                       13.25, 'EXPENSE', 'Food & Dining'),
  t('e4',  `${MONTH}-08`, 'DOORDASH - THAI ORCHID',                       34.80, 'EXPENSE', 'Food & Dining'),
  t('e5',  `${MONTH}-11`, 'PANERA BREAD #0841',                           11.50, 'EXPENSE', 'Food & Dining'),
  t('e6',  `${MONTH}-14`, 'UBER EATS - SUSHI PLACE',                      28.40, 'EXPENSE', 'Food & Dining'),
  t('e7',  `${MONTH}-17`, "WENDY'S #1192",                                 9.20, 'EXPENSE', 'Food & Dining'),
  t('e8',  `${MONTH}-20`, 'THE CAPITAL GRILLE - DINNER',                 218.00, 'EXPENSE', 'Food & Dining', true),

  // ---- GROCERIES ----
  t('e9',  `${MONTH}-03`, 'WHOLE FOODS MARKET',                           92.40, 'EXPENSE', 'Groceries'),
  t('e10', `${MONTH}-10`, 'KROGER #0221',                                  58.70, 'EXPENSE', 'Groceries'),
  t('e11', `${MONTH}-17`, "TRADER JOE'S #412",                             44.90, 'EXPENSE', 'Groceries'),
  t('e12', `${MONTH}-24`, 'COSTCO WHOLESALE #0981',                       189.50, 'EXPENSE', 'Groceries', true),
  t('e13', `${MONTH}-28`, 'PUBLIX SUPER MARKET',                           67.20, 'EXPENSE', 'Groceries'),

  // ---- TRANSPORTATION ----
  t('e14', `${MONTH}-02`, 'UBER TRIP',                                    14.50, 'EXPENSE', 'Transportation'),
  t('e15', `${MONTH}-06`, 'SHELL OIL STATION',                             48.20, 'EXPENSE', 'Transportation'),
  t('e16', `${MONTH}-13`, 'LYFT RIDE',                                    22.00, 'EXPENSE', 'Transportation'),
  t('e17', `${MONTH}-19`, 'CITY PARKING GARAGE',                          12.00, 'EXPENSE', 'Transportation'),
  t('e18', `${MONTH}-26`, 'CHEVRON GAS STATION',                           51.80, 'EXPENSE', 'Transportation'),

  // ---- SHOPPING ----
  t('e19', `${MONTH}-04`, 'AMAZON.COM ORDER',                              34.99, 'EXPENSE', 'Shopping'),
  t('e20', `${MONTH}-09`, 'TARGET STORE #1482',                            67.50, 'EXPENSE', 'Shopping'),
  t('e21', `${MONTH}-15`, 'BEST BUY #00412 - MONITOR',                   429.99, 'EXPENSE', 'Shopping', true),
  t('e22', `${MONTH}-21`, 'AMAZON PRIME SUBSCRIPTION',                    14.99, 'EXPENSE', 'Shopping'),
  t('e23', `${MONTH}-27`, 'NIKE FACTORY STORE',                            89.00, 'EXPENSE', 'Shopping'),

  // ---- ENTERTAINMENT ----
  t('e24', `${MONTH}-01`, 'NETFLIX SUBSCRIPTION',                          15.99, 'EXPENSE', 'Entertainment'),
  t('e25', `${MONTH}-01`, 'SPOTIFY PREMIUM',                                9.99, 'EXPENSE', 'Entertainment'),
  t('e26', `${MONTH}-08`, 'STEAM GAME PURCHASE',                           12.99, 'EXPENSE', 'Entertainment'),
  t('e27', `${MONTH}-16`, 'CONCERT TICKETS - TICKETMASTER',               148.00, 'EXPENSE', 'Entertainment', true),
  t('e28', `${MONTH}-23`, 'HULU + LIVE TV',                                17.99, 'EXPENSE', 'Entertainment'),

  // ---- UTILITIES ----
  t('e29', `${MONTH}-05`, 'DUKE ENERGY - ELECTRIC BILL',                   82.40, 'EXPENSE', 'Utilities'),
  t('e30', `${MONTH}-05`, 'COMCAST XFINITY INTERNET',                      79.99, 'EXPENSE', 'Utilities'),
  t('e31', `${MONTH}-05`, 'T-MOBILE PHONE BILL',                           55.00, 'EXPENSE', 'Utilities'),
  t('e32', `${MONTH}-05`, 'CITY WATER & SEWER',                            38.50, 'EXPENSE', 'Utilities'),

  // ---- HEALTHCARE ----
  t('e33', `${MONTH}-07`, 'CVS PHARMACY #8821',                            24.60, 'EXPENSE', 'Healthcare'),
  t('e34', `${MONTH}-14`, 'DR. SMITH COPAY',                               30.00, 'EXPENSE', 'Healthcare'),
  t('e35', `${MONTH}-21`, 'CIGNA HEALTH INSURANCE PREMIUM',               180.00, 'EXPENSE', 'Healthcare'),

  // ---- SUBSCRIPTIONS ----
  t('e36', `${MONTH}-01`, 'ADOBE CREATIVE CLOUD ANNUAL',                  54.99, 'EXPENSE', 'Subscriptions'),
  t('e37', `${MONTH}-15`, 'GYM MEMBERSHIP MONTHLY',                        29.99, 'EXPENSE', 'Subscriptions'),

  // ---- TRAVEL ----
  t('e38', `${MONTH}-10`, 'DELTA AIRLINES FLIGHT',                        284.00, 'EXPENSE', 'Travel'),
  t('e39', `${MONTH}-11`, 'MARRIOTT HOTEL STAY',                          198.00, 'EXPENSE', 'Travel'),
  t('e40', `${MONTH}-12`, 'AIRBNB BOOKING',                               165.00, 'EXPENSE', 'Travel'),

  // ---- INVESTMENTS ----
  t('e47', `${MONTH}-03`, 'FIDELITY INVESTMENTS - TRANSFER',              500.00, 'EXPENSE', 'Investments'),
  t('e48', `${MONTH}-17`, 'ROBINHOOD - STOCK PURCHASE',                   250.00, 'EXPENSE', 'Investments'),
  t('e49', `${MONTH}-25`, 'COINBASE - CRYPTO PURCHASE',                   100.00, 'EXPENSE', 'Investments'),

  // ---- OTHER (manual resolution panel) ----
  t('e41', `${MONTH}-08`, 'POS DEBIT 4829 MAIN ST',                        22.50, 'EXPENSE', 'Other Expenses'),
  t('e42', `${MONTH}-12`, 'ACH PAYMENT REF 44820',                          85.00, 'EXPENSE', 'Other Expenses'),
  t('e43', `${MONTH}-16`, 'CHECKCARD 1029 ONLINE',                         15.00, 'EXPENSE', 'Other Expenses'),
  t('e44', `${MONTH}-19`, 'MISCELLANEOUS DEBIT',                            42.00, 'EXPENSE', 'Other Expenses'),
  t('e45', `${MONTH}-25`, 'POINT OF SALE PURCHASE',                        11.99, 'EXPENSE', 'Other Expenses'),
  t('e46', `${MONTH}-29`, 'DEBIT CARD PURCHASE #2291',                     67.40, 'EXPENSE', 'Other Expenses'),
]

export const mockCategoryResults = buildCategoryResults(mockTransactions)

function buildCategoryResults(transactions) {
  const map = {}
  for (const t of transactions) {
    if (!map[t.category]) {
      map[t.category] = { category: t.category, type: t.type, total: 0, count: 0 }
    }
    map[t.category].total += t.amount
    map[t.category].count++
  }

  const totalIncome   = transactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0)

  return Object.values(map).map(cr => ({
    ...cr,
    total:      Math.round(cr.total * 100) / 100,
    percentage: Math.round((cr.total / (cr.type === 'INCOME' ? totalIncome : totalExpenses)) * 10000) / 100,
  })).sort((a, b) => b.total - a.total)
}

export const mockTotals = (() => {
  const income   = mockTransactions.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0)
  const expenses = mockTransactions.filter(t => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0)
  return {
    totalIncome:    Math.round(income * 100) / 100,
    totalExpenses:  Math.round(expenses * 100) / 100,
    netCashFlow:    Math.round((income - expenses) * 100) / 100,
    flaggedCount:   mockTransactions.filter(t => t.flagged).length,
    dateRangeStart: `${MONTH}-01`,
    dateRangeEnd:   `${MONTH}-29`,
  }
})()
