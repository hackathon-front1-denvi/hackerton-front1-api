---
name: date-fns
description: Use date-fns library for all date operations including formatting, parsing, calculations, and date range operations. Use when working with dates, Date objects, date formatting, date calculations, or timezone operations.
---

# Date-fns Usage

This project uses `date-fns` for all date-related operations. Always use date-fns functions instead of native Date methods or manual date manipulation.

## Common Operations

### Formatting Dates

Use `format` to convert Date objects to strings:

```typescript
import { format } from 'date-fns'

// YYYY-MM-DD format
const dateStr = format(new Date(), 'yyyy-MM-dd')

// Other common formats
format(date, 'yyyy-MM-dd HH:mm:ss')
format(date, 'MM/dd/yyyy')
```

### Parsing Dates

Use `parse` to convert strings to Date objects:

```typescript
import { parse } from 'date-fns'

const date = parse('2024-01-15', 'yyyy-MM-dd', new Date())
```

### Date Range Operations

Use helper functions for common date ranges:

```typescript
import { startOfDay, endOfDay, startOfYear, endOfYear } from 'date-fns'

const dayStart = startOfDay(date)
const dayEnd = endOfDay(date)
const yearStart = startOfYear(date)
const yearEnd = endOfYear(date)
```

### ISO Format

Use `formatISO` for ISO 8601 format:

```typescript
import { formatISO } from 'date-fns'

const isoString = formatISO(new Date())
```

### Validation

Use `isValid` to check if a date is valid:

```typescript
import { isValid, parse } from 'date-fns'

const date = parse('invalid', 'yyyy-MM-dd', new Date())
if (isValid(date)) {
  // use date
}
```

## Common Patterns

### Format Birth Date

```typescript
import { format } from 'date-fns'

const birthDate = format(person.birthDate, 'yyyy-MM-dd')
```

### Date Calculations

```typescript
import { addDays, addMonths, addYears, subDays } from 'date-fns'

const tomorrow = addDays(new Date(), 1)
const nextMonth = addMonths(new Date(), 1)
const lastYear = subDays(new Date(), 365)
```

## When to Use

- ✅ Formatting Date objects to strings
- ✅ Parsing date strings to Date objects
- ✅ Date calculations (add/subtract days, months, years)
- ✅ Getting date ranges (start/end of day, week, month, year)
- ✅ Date validation
- ✅ ISO format conversion

## When NOT to Use

- ❌ Don't use native Date methods for formatting (e.g., `toISOString()`, manual string concatenation)
- ❌ Don't manually calculate dates (e.g., `date.getTime() + 86400000`)
- ❌ Don't use other date libraries (moment.js, dayjs, etc.)

## Examples from Codebase

```typescript
// Format date for API
const formattedDate = format(date, 'yyyy-MM-dd')

// Get date range for queries
const start = startOfDay(date)
const end = endOfDay(date)

// Parse user input
const parsedDate = parse(input, 'yyyy-MM-dd', new Date())
```
