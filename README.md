# DoDate

[![CI](https://img.shields.io/github/actions/workflow/status/Doolooper/DoDate/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/Doolooper/DoDate/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/@doolooper/dodate?style=flat-square)](https://www.npmjs.com/package/@doolooper/dodate) ![npm](https://img.shields.io/npm/l/@doolooper/dodate?style=flat-square)

![npm](https://img.shields.io/npm/dt/@doolooper/dodate?style=flat-square) ![npm bundle size](https://img.shields.io/bundlephobia/min/@doolooper/dodate?style=flat-square) ![npm bundle size](https://img.shields.io/bundlephobia/minzip/@doolooper/dodate?style=flat-square) ![npm dependency](https://img.shields.io/librariesio/release/npm/@doolooper/dodate?style=flat-square)

### A simple immutable solution to Jalali/Shamsi dates, without time zones

DoDate wraps a JavaScript `Date` and gives you Gregorian and Jalali (Shamsi / Persian) views of it side by side: getters, arithmetic, start/end of month, comparisons, parsing and formatting with Persian month and weekday names. Every method that changes a value returns a **new** `DoDate`.

It is built on [dayjs](https://day.js.org/) and [jalaali-js](https://github.com/jalaali/jalaali-js) and ships with TypeScript types.

> [!WARNING] DoDate works in the **local time of the machine it runs on** and has no time zone support. If your dates carry a time zone, or the server and client are in different zones, you will get different results. :boom:

## Installation

```shell
npm install @doolooper/dodate
```

or

```shell
yarn add @doolooper/dodate
```

Requires Node.js 22 or later.

## Quick start

```ts
import DoDate from "@doolooper/dodate";

const nowruz = DoDate.fromJalali(1402, 1, 1, 14, 30);

nowruz.formatJalali("YYYY/MM/DD HH:mm"); // "1402/01/01 14:30"
nowruz.formatJalali("dd D MMMM YYYY"); // "سه‌شنبه 1 فروردین 1402"
nowruz.format("YYYY-MM-DD"); // "2023-03-21"
nowruz.toString(); // "2023-03-21T14:30:00.000"

nowruz.getYearJalali(); // 1402
nowruz.getYear(); // 2023

const nextMonth = nowruz.addJalaliMonths(1);
nextMonth.formatJalali("YYYY/MM/DD"); // "1402/02/01"
nowruz.formatJalali("YYYY/MM/DD"); // "1402/01/01" (unchanged)

nowruz.endOfMonthJalali().formatJalali("YYYY/MM/DD"); // "1402/01/31"

DoDate.parseJalali("1402/12/29", "YYYY/MM/DD").format("YYYY-MM-DD"); // "2024-03-19"
DoDate.parse("2023-03-21 08:15", "YYYY-MM-DD HH:mm").formatJalali("YYYY-MM-DD HH:mm"); // "1402-01-01 08:15"

JSON.stringify({ date: nowruz }); // '{"date":"2023-03-21T14:30:00.000"}'
```

The default import works the same in TypeScript, bundlers and native Node ES modules. With CommonJS `require`, the class is on `.default`:

```js
const DoDate = require("@doolooper/dodate").default;
```

## Conventions

- **Months are 1-based** in every getter and in `fromJalali` (Farvardin = 1, January = 1).
- **Gregorian vs Jalali:** methods without a suffix work on the Gregorian calendar; methods with `Jalali` in the name work on the Jalali calendar.
- **Invalid input** (for example a string that does not match the pattern) does not throw. It returns a `DoDate` whose `isValid()` is `false`, whose getters return `0`, and whose `format` / `formatJalali` return `"Invalid Date"`.
- **Default pattern** for `parse`, `parseJalali` and `toString` is `YYYY-MM-DDTHH:mm:ss`.
- **Immutable:** a `DoDate` keeps its own copy of the date. Changing the `Date` you passed to `fromDate`, or the one `getDate()` returns, does not change it.
- **Shared dayjs:** when DoDate loads, it registers the dayjs `isLeapYear`, `weekOfYear` and `dayOfYear` plugins with `dayjs.extend`. If your app also uses dayjs and npm installs a single copy, `.isLeapYear()`, `.week()` and `.dayOfYear()` become available on your dayjs too. DoDate does not change the dayjs locale or any other setting.

## API

### Creating a DoDate

The constructor is private; use one of these static methods.

| Method                                                                          | Description                        |
| ------------------------------------------------------------------------------- | ---------------------------------- |
| `DoDate.now(): DoDate`                                                          | Current date and time.             |
| `DoDate.fromDate(date: Date): DoDate`                                           | Wrap a copy of an existing `Date`. |
| `DoDate.fromJalali(year, month, day, hour = 0, minute = 0, second = 0): DoDate` | Build from Jalali parts.           |
| `DoDate.parse(date: string, pattern = "YYYY-MM-DDTHH:mm:ss"): DoDate`           | Parse a Gregorian date string.     |
| `DoDate.parseJalali(date: string, pattern = "YYYY-MM-DDTHH:mm:ss"): DoDate`     | Parse a Jalali date string.        |

### Static helpers

| Method | Description |
| --- | --- |
| `DoDate.isLeapYear(date: Date \| number): boolean` | Is the Gregorian year (or the year of `date`) a leap year? |
| `DoDate.isLeapYearJalali(date: Date \| number): boolean` | Is the Jalali year (or the Jalali year of `date`) a leap year? |

### Getters

| Gregorian      | Jalali               | Returns                                      |
| -------------- | -------------------- | -------------------------------------------- |
| `getYear()`    | `getYearJalali()`    | year                                         |
| `getMonth()`   | `getMonthJalali()`   | month, 1–12                                  |
| `getDay()`     | `getDayJalali()`     | day of month                                 |
| `getHour()`    |                      | hour, 0–23                                   |
| `getMinute()`  |                      | minute                                       |
| `getSecond()`  |                      | second                                       |
| `dayOfWeek()`  | `dayOfWeekJalali()`  | weekday: Sunday = 0 / Shanbeh (Saturday) = 0 |
| `dayOfYear()`  | `dayOfYearJalali()`  | day of the year, starting at 1               |
| `weekOfYear()` | `weekOfYearJalali()` | week of the year, starting at 1              |
| `isLeapYear()` | `isLeapYearJalali()` | `true` if the current year is a leap year    |

Also:

- `getDate(): Date` returns a copy of the underlying `Date`.
- `isValid(): boolean` returns `false` when the value could not be built from the input.
- Weeks: `weekOfYear()` uses dayjs (weeks start on Sunday, and the last days of December can be week 1 of the next year). `weekOfYearJalali()` uses Saturday-to-Friday weeks: week 1 is the week that contains 1 Farvardin, so it can be shorter than 7 days, and the count does not wrap into the next year. The last week is 53, or 54 in a leap year that starts on a Friday (1399, 1416).

### Arithmetic

All return a new `DoDate`.

| Gregorian                                 | Jalali                                                |
| ----------------------------------------- | ----------------------------------------------------- |
| `addDays(days)` / `subDays(days)`         | `addJalaliDays(days)` / `subJalaliDays(days)`         |
| `addMonths(months)` / `subMonths(months)` | `addJalaliMonths(months)` / `subJalaliMonths(months)` |
| `addYears(years)` / `subYears(years)`     | `addJalaliYears(years)` / `subJalaliYears(years)`     |
| `startOfMonth()` / `endOfMonth()`         | `startOfMonthJalali()` / `endOfMonthJalali()`         |

When adding or subtracting months or years would land on a day that does not exist in the target month, the day is clamped to the last day of that month (for example `1402/06/31` plus one Jalali month is `1402/07/30`, and Jan 31 plus one month is Feb 28). Arithmetic keeps the time of day.

`startOfMonthJalali()` and `endOfMonthJalali()` return the first and last day of the Jalali month at `00:00:00`.

### Setters

All return a new `DoDate`. Months are 1-based and `setDay` / `setJalaliDay` set the day of the month.

| Gregorian           | Jalali                  |
| ------------------- | ----------------------- |
| `setYear(year)`     | `setJalaliYear(year)`   |
| `setMonth(month)`   | `setJalaliMonth(month)` |
| `setDay(day)`       | `setJalaliDay(day)`     |
| `setHour(hour)`     |                         |
| `setMinute(minute)` |                         |
| `setSecond(second)` |                         |

### Comparison

Each takes `(date: Date | DoDate, onlyDate = false)`. With `onlyDate = true` the time of day is ignored. Neither value is changed by the comparison.

- `isAfter(date, onlyDate?)`
- `isAfterOrEqual(date, onlyDate?)`
- `isBefore(date, onlyDate?)`
- `isBeforeOrEqual(date, onlyDate?)`
- `isEqual(date, onlyDate?)`

### Formatting and serialization

- `format(pattern: string): string` formats the Gregorian date with [dayjs format tokens](https://day.js.org/docs/en/display/format).
- `formatJalali(pattern: string): string` formats the Jalali date with the tokens below.
- `toString(): string` returns the Gregorian local time as `YYYY-MM-DDTHH:mm:ss.000`.
- `toJSON(): string` returns the same as `toString()`, so `JSON.stringify` works.

#### `formatJalali` tokens

| Token         | Output                                      | Example         |
| ------------- | ------------------------------------------- | --------------- |
| `YYYY`        | 4-digit year                                | `1402`          |
| `YY`          | 2-digit year                                | `02`            |
| `MMMM`, `MMM` | month name                                  | `فروردین`       |
| `MM`          | month, zero-padded                          | `01`            |
| `M`           | month                                       | `1`             |
| `DD`          | day, zero-padded                            | `01`            |
| `D`           | day                                         | `1`             |
| `dd`          | weekday name                                | `سه‌شنبه`       |
| `d`           | weekday short name                          | `س`             |
| `HH`          | hour 0–23, zero-padded                      | `14`            |
| `H`           | hour 0–23                                   | `14`            |
| `hh`, `h`     | hour on a 12-hour clock (1–12), zero-padded | `02`            |
| `mm`          | minute, zero-padded                         | `05`            |
| `m`           | minute                                      | `5`             |
| `ss`          | second, zero-padded                         | `09`            |
| `s`           | second                                      | `9`             |
| `a`           | AM/PM marker                                | `ق.ظ.` / `ب.ظ.` |

To print text that contains token letters, put it in square brackets: `formatJalali("YYYY/MM/DD [at] HH:mm")` gives `"1402/01/01 at 14:30"` (without brackets, the `a` in `at` would print the AM/PM marker). Any other character is kept as is.

#### Parsing tokens

`parse` and `parseJalali` read the input from left to right along the pattern.

| Part    | Tokens                                                                    |
| ------- | ------------------------------------------------------------------------- |
| year    | `YYYY` (4 digits), `YY` (2 digits, taking the current century)            |
| month   | `MM` (2 digits), `M` (1 or 2 digits)                                      |
| day     | `DD` (2 digits), `D` (1 or 2 digits)                                      |
| hour    | `HH`, `hh` (2 digits), `H`, `h` (1 or 2 digits); `hh` / `h` use `a` / `A` |
| minute  | `mm` (2 digits), `m` (1 or 2 digits)                                      |
| second  | `ss` (2 digits), `s` (1 or 2 digits)                                      |
| AM / PM | `a`, `A`: `am`, `pm`, `a.m.`, `p.m.` (any case), `ق.ظ.`, `ب.ظ.`           |

- Use the one-letter tokens for values that may not be padded: `"1402/1/5"` and `"1402/10/5"` both parse with `"YYYY/M/D"`.
- Every other pattern character, and `[escaped text]`, skips one input character per character, whatever it is. So the default pattern `YYYY-MM-DDTHH:mm:ss` also reads `"2023-03-21 14:30:00"`.
- Year, month and day are required. If the input ends before the pattern does, the remaining time parts are `0` (`"2023-03-21"` parses with the default pattern).
- Input that does not fit the pattern (letters where digits should be, `"2023/3/21"` with `"YYYY/MM/DD"`) gives an invalid `DoDate`.
- Without `a` / `A`, `hh` and `h` are read as they are, like `HH`.

```ts
DoDate.parse("2023-03-21 02:30 PM", "YYYY-MM-DD hh:mm A").format("HH:mm"); // "14:30"
DoDate.parseJalali("1402/1/5 8:15 ب.ظ.", "YYYY/M/D h:mm a").formatJalali("YYYY/MM/DD HH:mm"); // "1402/01/05 20:15"
```

## Development

```shell
npm install
npm test        # mocha + ts-node, tests in test/
npm run lint    # eslint
npm run format  # prettier
npm run build   # compiles src/ to dist/
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the release steps and [CHANGELOG.md](CHANGELOG.md) for the release history.

## License

[MIT](LICENSE)
