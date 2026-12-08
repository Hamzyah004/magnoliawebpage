# Magnolia Webpage

Web shop for Magnolia Natural cosmetics.

Unit tests (Vitest)

Requires Node.js 20+ and npm.

Setup:
npm install

Run tests:
npm test

Run with coverage:
npm run coverage

The HTML coverage report is generated in coverage/index.html.

Coverage summary (js/shop-logic.js):
- 35 tests across 3 files (tests/cart.test.js, tests/validation.test.js, tests/orders.test.js)
- Statements: 100%
- Branches: 88.33%
- Functions: 100%
- Lines: 100%

Coverage comment:
The coverage report shows that all lines and functions in js/shop-logic.js ran, along with 88.33% of branches. It tells me which fallback branches (like null/empty defaults) were not visited yet, so I know where tests might be missing. It does not prove the logic is bug-free: for example, the old regex match(/[\d.]+/) would still hit 100% line coverage on simple prices like "30.00 KM", while returning 100 instead of 15 for "100ml - 15.00 KM | 200ml - 25.00KM". Boundary tests and checking real edge cases are what catch those bugs, not the coverage percentage alone.
