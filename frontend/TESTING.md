# TCTA Testing Guide

This document outlines the testing infrastructure for the TCTA membership application frontend.

## Overview

The project uses **Vitest** with **React Testing Library** for comprehensive frontend testing. Testing is configured for jsdom environment with coverage thresholds at 70% across all metrics.

## Setup

### Prerequisites
- Node.js 18+ (specified in .mise.toml)
- pnpm package manager (specified in .mise.toml)

### Installation
```bash
pnpm install
```

## Running Tests

### Run all tests once
```bash
pnpm test
```

### Run tests in watch mode (re-runs on file changes)
```bash
pnpm test:watch
```

### Generate coverage report
```bash
pnpm test:coverage
```

Coverage report is generated in HTML format at `coverage/index.html`.

## Test Files Structure

Tests follow the same folder structure as source code with `.test.tsx` or `.test.ts` extensions:

```
src/
├── components/
│   ├── shared/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   ├── Card.tsx
│   │   ├── Card.test.tsx
│   │   ├── Input.tsx
│   │   ├── Input.test.tsx
│   │   ├── Modal.tsx
│   │   ├── Modal.test.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── StatusBadge.test.tsx
│   │   ├── AdminTable.tsx
│   │   ├── AdminTable.test.tsx
│   │   ├── Charts/
│   │   │   ├── PieChart.tsx
│   │   │   ├── PieChart.test.tsx
│   │   │   ├── LineChart.tsx
│   │   │   ├── LineChart.test.tsx
│   │   ├── Navigation/
│   │   │   ├── Header.tsx
│   │   │   ├── Header.test.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Footer.test.tsx
│   ├── AdminDashboard/
│   │   ├── sections/
│   │   │   ├── AdminTraders.tsx
│   │   │   ├── AdminTraders.test.tsx
├── constants/
│   ├── theme.ts
│   ├── theme.test.ts
│   ├── strings.ts
│   ├── strings.test.ts (todo)
├── data/
│   ├── sampleAdminData.ts
│   ├── sampleAdminData.test.ts
│   ├── sampleMemberData.ts
│   ├── sampleMemberData.test.ts (todo)
│   ├── samplePublicData.ts
│   ├── samplePublicData.test.ts (todo)
├── tests/
│   ├── setup.ts
```

## Test Environment

### Configuration Files

**`vitest.config.ts`** - Main Vitest configuration:
- Environment: jsdom (browser-like testing)
- Test setup file: `src/tests/setup.ts`
- Coverage thresholds: 70% for lines, functions, branches, statements
- Test file patterns: `**/*.test.{ts,tsx}` and `**/*.spec.{ts,tsx}`

**`src/tests/setup.ts`** - Test environment initialization:
- Cleans up DOM after each test with `afterEach(cleanup())`
- Mocks `window.matchMedia()` for responsive design testing
- Mocks `localStorage` with vi.fn()

## Component Test Examples

### Button Component
```typescript
describe('Button Component', () => {
  it('renders button with text', () => {
    render(<Button>Click Me</Button>)
    expect(screen.getByText('Click Me')).toBeInTheDocument()
  })

  it('handles click events', async () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    
    await userEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledOnce()
  })
})
```

### Data Component
```typescript
describe('Sample Admin Data', () => {
  it('has trader objects with required fields', () => {
    SAMPLE_TRADERS.forEach(trader => {
      expect(trader.name).toBeDefined()
      expect(trader.id).toBeDefined()
      expect(trader.status).toMatch(/^(ACTIVE|PENDING)$/)
    })
  })
})
```

## Testing Best Practices

### 1. Test Structure
- Use `describe()` blocks to organize tests by functionality
- Use `it()` for individual test cases with clear names
- Follow Arrange-Act-Assert pattern

### 2. User Interactions
```typescript
import userEvent from '@testing-library/user-event'

// Type into an input
await userEvent.type(input, 'text')

// Click a button
await userEvent.click(button)

// Hover
await userEvent.hover(element)
```

### 3. Querying Elements
Prefer these query order (accessibility-first):
```typescript
// Best: accessible to everyone
screen.getByRole('button')
screen.getByLabelText('Username')
screen.getByPlaceholderText('Enter text')
screen.getByText('Submit')

// Good: reasonable alternatives
screen.getByDisplayValue('value')
screen.getByTitle('title')

// Last resort: fragile to changes
screen.getByTestId('test-id')
```

### 4. Assertions
```typescript
// Element presence
expect(element).toBeInTheDocument()
expect(element).toBeVisible()

// Content
expect(element).toHaveTextContent('text')
expect(element).toHaveAttribute('href', '/path')

// Styling
expect(element).toHaveClass('active')
expect(element).toHaveStyle({ color: 'red' })

// State
expect(input).toBeDisabled()
expect(input).toBeFocused()
expect(button).toHaveAttribute('type', 'submit')

// Callbacks
expect(fn).toHaveBeenCalled()
expect(fn).toHaveBeenCalledWith(arg)
expect(fn).toHaveBeenCalledOnce()
```

## Coverage Goals

Current coverage targets: **70%**
- Lines: 70%
- Functions: 70%
- Branches: 70%
- Statements: 70%

Coverage is tracked in `coverage/` directory after running `pnpm test:coverage`.

## Testing Areas Covered

### Shared Components (7 components)
- ✅ Button: 33 tests
- ✅ Card: 7 tests
- ✅ Input: 11 tests
- ✅ Modal: 8 tests
- ✅ StatusBadge: 8 tests
- ✅ AdminTable: 10 tests
- ✅ Charts: 20 tests (PieChart: 8, LineChart: 10)
- ✅ Navigation: 18 tests (Header: 8, Footer: 10)

### Constants (2 files)
- ✅ theme.ts: 6 test suites covering colors, spacing, fonts, consistency
- 🔄 strings.ts: Todo - tests for all UI text labels

### Sample Data (3 files)
- ✅ sampleAdminData.ts: 9 test suites validating trader, auction, union, quantity, statistics data
- 🔄 sampleMemberData.ts: Todo
- 🔄 samplePublicData.ts: Todo

### Section Components (10+ components)
- ✅ AdminTraders: 5 tests
- 🔄 AdminOverview: Todo
- 🔄 AdminStatistics: Todo
- 🔄 Other sections: Todo

## Common Testing Patterns

### Testing Form Inputs
```typescript
it('handles form submission', async () => {
  render(<LoginForm onSubmit={handleSubmit} />)
  
  await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'password123')
  await userEvent.click(screen.getByRole('button', { name: /submit/i }))
  
  expect(handleSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    password: 'password123'
  })
})
```

### Testing Conditional Rendering
```typescript
it('shows success message on success', () => {
  render(<Alert status="success">Done!</Alert>)
  expect(screen.getByText('Done!')).toBeInTheDocument()
})

it('shows error message on error', () => {
  render(<Alert status="error">Failed!</Alert>)
  expect(screen.getByText('Failed!')).toBeInTheDocument()
})
```

### Testing API Calls (with MSW)
```typescript
beforeEach(() => {
  server.listen()
})

afterEach(() => {
  server.resetHandlers()
  server.close()
})

it('fetches and displays traders', async () => {
  render(<TraderList />)
  
  const traders = await screen.findAllByRole('listitem')
  expect(traders).toHaveLength(3)
})
```

## Mocking Strategies

### Mocking Functions
```typescript
const mockFn = vi.fn()
const mockFn = vi.fn().mockReturnValue('value')
```

### Mocking Modules
```typescript
vi.mock('./api', () => ({
  fetchTraders: vi.fn().mockResolvedValue(MOCK_DATA)
}))
```

### Mocking Window APIs
```typescript
// Already mocked in setup.ts
window.matchMedia
localStorage
```

## Debugging Tests

### Running specific test file
```bash
pnpm test Button.test.tsx
```

### Running tests matching pattern
```bash
pnpm test --grep "renders"
```

### Debug output
```typescript
import { debug, screen } from '@testing-library/react'

debug() // prints entire DOM
screen.debug(element) // prints specific element
```

## CI/CD Integration

Tests should run in CI pipelines. Add to CI configuration:
```yaml
- name: Run tests
  run: pnpm test
  
- name: Generate coverage
  run: pnpm test:coverage
```

## Next Steps

1. **Complete sample data tests**: Add tests for sampleMemberData.ts and samplePublicData.ts
2. **Add strings.test.ts**: Validate all UI text labels in strings.ts
3. **Section component tests**: Test AdminOverview, AdminStatistics, MemberCertificates, etc.
4. **Integration tests**: Test page-level flows (login → dashboard → actions)
5. **E2E tests**: Use Playwright or Cypress for full user workflows
6. **Accessibility tests**: Add axe-core for a11y testing
