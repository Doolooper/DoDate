import dayjs from "dayjs";
import isLeapYear from "dayjs/plugin/isLeapYear";
import weekOfYear from "dayjs/plugin/weekOfYear";
import dayOfYear from "dayjs/plugin/dayOfYear";
import * as jalaali from "jalaali-js";
import { MONTH_NAMES, WEEKDAY_NAMES, WEEKDAY_SHORT_NAMES, zeroLeading } from "./utils";

dayjs.extend(isLeapYear);
dayjs.extend(weekOfYear);
dayjs.extend(dayOfYear);

type CalendarType = "jal" | "geo";

const defaultFormat = "YYYY-MM-DDTHH:mm:ss";
const PARSE_TOKENS = /\[([^\]]*)]|YYYY|YY|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|a|A/;
const PARSE_PARTS: { [token: string]: string } = {
    YYYY: "year",
    YY: "year",
    MM: "month",
    M: "month",
    DD: "day",
    D: "day",
    HH: "hour",
    H: "hour",
    hh: "hour12",
    h: "hour12",
    mm: "minute",
    m: "minute",
    ss: "second",
    s: "second",
};
const MERIDIEM = /^(a\.?m\.?|p\.?m\.?|ق\.?ظ\.?|ب\.?ظ\.?)/i;
const JALALI_FORMAT_TOKENS = /\[([^\]]*)]|YYYY|YYY|YY|MMMM|MMM|MM|M|DD|D|dd|d|HH|H|hh|h|mm|m|ss|s|a/g;

class DoDate {
    /**
     * @returns {DoDate} create a instance of DoDate of current date and time
     */
    public static now(): DoDate {
        return new DoDate();
    }

    /**
     * @param {Date} date value
     * @returns {DoDate} create a instance of DoDate from provided date
     */
    public static fromDate(date: Date): DoDate {
        return new DoDate(date);
    }

    /**
     * @param {number} year year of jalali date
     * @param {number} month month of jalali date
     * @param {number} day day of jalali date
     * @param {number} hour year of jalali date
     * @param {number} minute month of jalali date
     * @param {number} second day of jalali date
     * @returns {DoDate} create a instance of DoDate from provided jalali date
     */
    public static fromJalali(
        year: number,
        month: number,
        day: number,
        hour: number = 0,
        minute: number = 0,
        second: number = 0,
    ): DoDate {
        return DoDate.createJalali(year, month, day, hour, minute, second, 0);
    }

    private static createJalali(
        year: number,
        month: number,
        day: number,
        hour: number,
        minute: number,
        second: number,
        millisecond: number,
    ): DoDate {
        if (![year, month, day].every(Number.isFinite)) {
            return new DoDate(new Date(NaN));
        }
        try {
            const x = jalaali.toGregorian(year, month, day);
            return new DoDate(new Date(x.gy, x.gm - 1, x.gd, hour, minute, second, millisecond));
        } catch {
            // jalaali-js throws a RangeError for years outside -61..3177
            return new DoDate(new Date(NaN));
        }
    }

    /**
     * @param {string} date string value that represents a date
     * @param {string} pattern pattern that match the date
     * @returns {DoDate} create a instance of DoDate from provided value
     */
    public static parse(date: string, pattern: string = defaultFormat): DoDate {
        const [y, m, d, h, min, sec] = this.parseFormat(date, pattern, "geo");
        return new DoDate(new Date(y, m - 1, d, h, min, sec));
    }

    /**
     * @param {string} date string value that represents a date
     * @param {string} pattern pattern that match the date
     * @returns {DoDate} create a instance of DoDate from provided value
     */
    public static parseJalali(date: string, pattern: string = defaultFormat): DoDate {
        const [y, m, d, h, min, sec] = this.parseFormat(date, pattern, "jal");
        return this.fromJalali(y, m, d, h, min, sec);
    }

    /**
     * @param {(Date | number)} date given date or year
     * @returns {boolean} true if year is leap
     */
    public static isLeapYear(date: Date | number): boolean {
        if (typeof date === "number") {
            return dayjs(new Date(date, 2, 2)).isLeapYear();
        }
        return dayjs(date).isLeapYear();
    }

    /**
     * @param {(Date | number)} date given date or year
     * @returns {boolean} true if year is leap
     */
    public static isLeapYearJalali(date: Date | number): boolean {
        if (typeof date === "number") {
            return jalaali.isLeapJalaaliYear(date);
        }
        const jd = jalaali.toJalaali(date);
        return jalaali.isLeapJalaaliYear(jd.jy);
    }

    private static setYearStr(fullYear: number, year: string): string {
        return fullYear.toString().substr(0, 2) + year;
    }

    private static parseFormat(date: string, pattern: string, type: CalendarType): number[] {
        // Walk the pattern and the input together. Two-letter tokens (YYYY, YY, MM, DD, HH, hh, mm, ss)
        // need exactly that many digits; one-letter tokens (M, D, H, h, m, s) take 1 or 2 digits;
        // a / A read an AM/PM marker. Any other pattern character, and [escaped] text, skips the same
        // number of input characters, so "2019-01-15 22:12" still matches "YYYY-MM-DDTHH:mm".
        // When the input ends early, the remaining parts stay unset (time defaults to 0).
        const values: { [part: string]: string } = {};
        let meridiem: "am" | "pm" | undefined;
        let pos = 0;
        let last = 0;
        let match: RegExpExecArray | null;
        const tokens = new RegExp(PARSE_TOKENS.source, "g");

        const skip = (length: number) => {
            pos += length;
        };

        while ((match = tokens.exec(pattern)) !== null) {
            skip(match.index - last);
            last = match.index + match[0].length;
            if (pos >= date.length) {
                break;
            }
            if (match[1] !== undefined) {
                skip(match[1].length);
                continue;
            }
            const token = match[0];
            const rest = date.slice(pos);
            if (token === "a" || token === "A") {
                const marker = MERIDIEM.exec(rest);
                if (!marker) {
                    return [];
                }
                meridiem = /^(p|ب)/i.test(marker[0]) ? "pm" : "am";
                skip(marker[0].length);
                continue;
            }
            const width = token.length === 1 ? "{1,2}" : `{${token.length}}`;
            const digits = new RegExp(`^\\d${width}`).exec(rest);
            if (!digits) {
                return [];
            }
            values[PARSE_PARTS[token]] = digits[0];
            skip(digits[0].length);
        }

        let { year } = values;
        const { month, day } = values;
        if (year === undefined || month === undefined || day === undefined) {
            return [];
        }
        if (year.length < 4) {
            if (type === "jal") {
                const d = new Date(Date.now());
                const j = jalaali.toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
                year = this.setYearStr(j.jy, year);
            }
            if (type === "geo") {
                const d = new Date(Date.now());
                year = this.setYearStr(d.getFullYear(), year);
            }
        }
        let hour = +(values.hour ?? values.hour12 ?? 0);
        if (values.hour === undefined && values.hour12 !== undefined && meridiem !== undefined) {
            hour = (hour % 12) + (meridiem === "pm" ? 12 : 0);
        }
        return [+year, +month, +day, hour, +(values.minute ?? 0), +(values.second ?? 0)];
    }

    private date: Date;
    private year: number;
    private yearJalali: number;
    private month: number;
    private monthJalali: number;
    private day: number;
    private dayJalali: number;
    private hour: number;
    private minute: number;
    private second: number;
    private hasValidValue: boolean;

    private constructor(input: Date = new Date()) {
        // keep a private copy so changes to the caller's Date can't reach this instance
        this.date = input instanceof Date ? new Date(input.getTime()) : new Date(NaN);
        this.hasValidValue = this.isValidDate(this.date);
        if (this.hasValidValue) {
            const tempDate = dayjs(this.date);
            const [jy, jm, jd] = this.getJalali();

            this.year = tempDate.year();
            this.yearJalali = jy;
            this.month = tempDate.month() + 1;
            this.monthJalali = jm;
            this.day = tempDate.date();
            this.dayJalali = jd;
            this.hour = tempDate.hour();
            this.minute = tempDate.minute();
            this.second = tempDate.second();
        } else {
            this.year = 0;
            this.yearJalali = 0;
            this.month = 0;
            this.monthJalali = 0;
            this.day = 0;
            this.dayJalali = 0;
            this.hour = 0;
            this.minute = 0;
            this.second = 0;
        }
    }

    /**
     * @returns {Date} a copy of the current value as date; changing it does not change this instance
     */
    public getDate(): Date {
        return new Date(this.date.getTime());
    }

    /**
     * @returns {number} value of year
     */
    public getYear(): number {
        return this.year;
    }

    /**
     * @returns {number} value of jalali year
     */
    public getYearJalali(): number {
        return this.yearJalali;
    }

    /**
     * @returns {number} value of month
     */
    public getMonth(): number {
        return this.month;
    }

    /**
     * @returns {number} value of jalali month
     */
    public getMonthJalali(): number {
        return this.monthJalali;
    }

    /**
     * @returns {number} value of day
     */
    public getDay(): number {
        return this.day;
    }

    /**
     * @returns {number} value of jalali day
     */
    public getDayJalali(): number {
        return this.dayJalali;
    }

    /**
     * @returns {number} value of hour
     */
    public getHour(): number {
        return this.hour;
    }

    /**
     * @returns value of minute
     */
    public getMinute(): number {
        return this.minute;
    }

    /**
     * @returns {number} value of second
     */
    public getSecond(): number {
        return this.second;
    }

    /**
     * @returns {boolean} true if current instance hold valid date
     */
    public isValid(): boolean {
        return this.hasValidValue;
    }

    /**
     * @returns {number} number of day of week
     */
    public dayOfWeek(): number {
        return dayjs(this.date).day();
    }

    /**
     * @returns {number} number of jalali day of week
     */
    public dayOfWeekJalali(): number {
        const day = dayjs(this.date).day();
        switch (day) {
            case 0: {
                // یک شنبه
                return 1;
            }
            case 1: {
                // دوشنبه
                return 2;
            }
            case 2: {
                // سه شنبه
                return 3;
            }
            case 3: {
                // چهارشنبه
                return 4;
            }
            case 4: {
                // پتج شنبه
                return 5;
            }
            case 5: {
                // جمعه
                return 6;
            }
            case 6: {
                // شنبه
                return 0;
            }
            default: {
                return 0;
            }
        }
    }

    /**
     * @returns {number} number of day in year
     */
    public dayOfYear(): number {
        return dayjs(this.date).dayOfYear();
    }

    /**
     * @returns {number} number of jalali day in year
     */
    public dayOfYearJalali(): number {
        const jd = jalaali.j2d(this.yearJalali, 1, 1);
        const jdCurrent = jalaali.j2d(this.yearJalali, this.monthJalali, this.dayJalali);

        return jdCurrent - jd + 1;
    }

    /**
     * @returns {number} number of week in year
     */
    public weekOfYear(): number {
        return dayjs(this.date).week();
    }

    /**
     * Jalali weeks run from Saturday to Friday. Week 1 is the week that contains 1 Farvardin,
     * so it can be shorter than 7 days; the weeks do not wrap into the next year.
     * @returns {number} number of jalali week in year, starting at 1
     */
    public weekOfYearJalali(): number {
        const dayOfYear = this.dayOfYearJalali();
        // weekday of 1 Farvardin, Saturday = 0
        const firstDay = (((this.dayOfWeekJalali() - (dayOfYear - 1)) % 7) + 7) % 7;
        return Math.floor((dayOfYear - 1 + firstDay) / 7) + 1;
    }

    /**
     * @param {number} days number of days to add
     * @returns {DoDate} new instance of DoDate with added value
     */
    public addDays(days: number): DoDate {
        return new DoDate(dayjs(this.date).add(days, "day").toDate());
    }

    /**
     * @param days number of days to sub
     * @returns new instance of DoDate with subbed value
     */
    public subDays(days: number): DoDate {
        return new DoDate(dayjs(this.date).subtract(days, "day").toDate());
    }

    /**
     * @param {number} days number of jalali days to add
     * @returns {DoDate}  instance of DoDate with added value
     */
    public addJalaliDays(days: number): DoDate {
        const jd = jalaali.j2d(this.yearJalali, this.monthJalali, this.dayJalali);
        const newDay = jd + days;
        const newDate = jalaali.d2j(newDay);
        return this.withJalaliTime(newDate.jy, newDate.jm, newDate.jd);
    }

    /**
     * @param {number} days number of jalali days to add
     * @returns {DoDate} new instance of DoDate with subbed value
     */
    public subJalaliDays(days: number): DoDate {
        const jd = jalaali.j2d(this.yearJalali, this.monthJalali, this.dayJalali);
        const newDay = jd - days;
        const newDate = jalaali.d2j(newDay);
        return this.withJalaliTime(newDate.jy, newDate.jm, newDate.jd);
    }

    /**
     * @param {number} months number of month to add
     * @returns {DoDate} new instance of DoDate with added value
     */
    public addMonths(months: number): DoDate {
        return new DoDate(dayjs(this.date).add(months, "month").toDate());
    }

    /**
     * @param {number} months number of month to sun
     * @returns {DoDate} new instance of DoDate with subbed value
     */
    public subMonths(months: number): DoDate {
        return new DoDate(dayjs(this.date).subtract(months, "month").toDate());
    }

    /**
     * @param {number} months number of jalali month to add
     * @returns {DoDate} new instance of DoDate with added value
     */
    public addJalaliMonths(months: number): DoDate {
        const total = this.yearJalali * 12 + (this.monthJalali - 1) + months;
        const newYear = Math.floor(total / 12);
        const newMonth = total - newYear * 12 + 1;
        return this.withJalali(newYear, newMonth, this.dayJalali);
    }

    /**
     * @param {number} months number of jalali month to sub
     * @returns {DoDate} new instance of DoDate with subbed value
     */
    public subJalaliMonths(months: number): DoDate {
        return this.addJalaliMonths(-months);
    }

    /**
     * @param {number} years number of year to add
     * @returns {DoDate} new instance of DoDate with added value
     */
    public addYears(years: number): DoDate {
        return new DoDate(dayjs(this.date).add(years, "year").toDate());
    }

    /**
     * @param {number} years number of jalali year to sun
     * @returns {DoDate} new instance of DoDate with subbed value
     */
    public subYears(years: number): DoDate {
        return new DoDate(dayjs(this.date).subtract(years, "year").toDate());
    }

    /**
     * @param {number} years number of year to add
     * @returns {DoDate} new instance of DoDate with added value
     */
    public addJalaliYears(years: number): DoDate {
        return this.withJalali(this.yearJalali + years, this.monthJalali, this.dayJalali);
    }

    /**
     * @param {number} years number of jalali year to sun
     * @returns {DoDate} new instance of DoDate with subbed value
     */
    public subJalaliYears(years: number): DoDate {
        return this.withJalali(this.yearJalali - years, this.monthJalali, this.dayJalali);
    }

    /**
     * @returns {DoDate} new instance of DoDate with start of month of current date
     */
    public startOfMonth(): DoDate {
        return new DoDate(dayjs(this.date).startOf("month").toDate());
    }

    /**
     * @returns {DoDate} new instance of DoDate with end of month of current date
     */
    public endOfMonth(): DoDate {
        return new DoDate(dayjs(this.date).endOf("month").toDate());
    }

    /**
     * @returns {DoDate} new instance of DoDate with start of jalali month of current date
     */
    public startOfMonthJalali(): DoDate {
        const [jy, jm] = this.getJalali();
        return DoDate.fromJalali(jy, jm, 1);
    }

    /**
     * @returns {DoDate} new instance of DoDate with end of jalali month of current date
     */
    public endOfMonthJalali(): DoDate {
        const [jy, jm] = this.getJalali();
        const ml = jalaali.jalaaliMonthLength(jy, jm);
        return DoDate.fromJalali(jy, jm, ml);
    }

    /**
     * check whether current date is after the provided date
     * @param {(Date | DoDate)} date value to compare
     * @param {boolean} onlyDate only date part should be compared
     * @returns {boolean} true if current date is after the provided date
     */
    public isAfter(date: Date | DoDate, onlyDate: boolean = false): boolean {
        return this.compare(date, onlyDate) > 0;
    }

    /**
     * check whether current date is after or equal to the provided date
     * @param {(Date | DoDate)} date value to compare
     * @param {boolean} onlyDate only date part should be compared
     * @returns {boolean} true if current date is after or equal
     */
    public isAfterOrEqual(date: Date | DoDate, onlyDate: boolean = false): boolean {
        return this.compare(date, onlyDate) >= 0;
    }

    /**
     * check whether current date is before the provided date
     * @param {(Date | DoDate)} date value to compare
     * @param {boolean} onlyDate only date part should be compared
     * @returns {boolean} true if current date is before
     */
    public isBefore(date: Date | DoDate, onlyDate: boolean = false): boolean {
        return this.compare(date, onlyDate) < 0;
    }

    /**
     * check whether current date is before or equal to the provided date
     * @param {(Date | DoDate)} date value to compare
     * @param {boolean} onlyDate only date part should be compared
     * @returns {boolean} true if current date is before or equal
     */
    public isBeforeOrEqual(date: Date | DoDate, onlyDate: boolean = false): boolean {
        return this.compare(date, onlyDate) <= 0;
    }

    /**
     * check whether current date is equal to the provided date
     * @param {(Date | DoDate)} date value to compare
     * @param {boolean} onlyDate only date part should be compared
     * @returns {boolean} true if current date is equal
     */
    public isEqual(date: Date | DoDate, onlyDate: boolean = false): boolean {
        return this.compare(date, onlyDate) === 0;
    }

    /**
     * format current value
     * @param {string} pattern  value to compare
     * @returns {string} formatted date
     */
    public format(pattern: string): string {
        return dayjs(this.date).format(pattern);
    }

    /**
     * format current value
     * @param {string} pattern  value to compare
     * @returns {string} formatted date
     */
    public formatJalali(pattern: string): string {
        if (!this.hasValidValue) {
            return "Invalid Date";
        }
        const [jy, jm, jd] = this.getJalali();
        const weekday = this.dayOfWeekJalali();
        const hour12 = this.hour % 12 || 12;

        const token = (t: string): string => {
            switch (t) {
                case "YYYY":
                case "YYY":
                    return `${jy}`;
                case "YY":
                    return `${jy}`.slice(2);
                case "MMMM":
                case "MMM":
                    return MONTH_NAMES[jm - 1];
                case "MM":
                    return zeroLeading(`${jm}`);
                case "M":
                    return `${jm}`;
                case "DD":
                    return zeroLeading(`${jd}`);
                case "D":
                    return `${jd}`;
                case "dd":
                    return WEEKDAY_NAMES[weekday];
                case "d":
                    return WEEKDAY_SHORT_NAMES[weekday];
                case "HH":
                    return zeroLeading(`${this.hour}`);
                case "H":
                    return `${this.hour}`;
                case "hh":
                case "h":
                    return zeroLeading(`${hour12}`);
                case "mm":
                    return zeroLeading(`${this.minute}`);
                case "m":
                    return `${this.minute}`;
                case "ss":
                    return zeroLeading(`${this.second}`);
                case "s":
                    return `${this.second}`;
                case "a":
                    return this.hour >= 12 ? "ب.ظ." : "ق.ظ.";
                default:
                    return t;
            }
        };

        // one pass over the pattern, longest token first, so replaced text is never scanned again;
        // text in [brackets] is copied without the brackets, like dayjs format()
        return pattern.replace(JALALI_FORMAT_TOKENS, (match: string, escaped?: string) =>
            escaped !== undefined ? escaped : token(match),
        );
    }

    /**
     * @returns {boolean} true if current year is leap
     */
    public isLeapYear(): boolean {
        return dayjs(this.date).isLeapYear();
    }

    /**
     * @returns {boolean} true if current year is leap
     */
    public isLeapYearJalali(): boolean {
        const jd = jalaali.toJalaali(this.date);
        return jalaali.isLeapJalaaliYear(jd.jy);
    }

    /**
     * @param {number} year the value to set
     * @returns {DoDate} return new value with year provided
     */
    public setYear(year: number): DoDate {
        return new DoDate(dayjs(this.date).set("year", year).toDate());
    }

    /**
     * @param {number} month the value to set, 1-12
     * @returns {DoDate} return new value with month provided
     */
    public setMonth(month: number): DoDate {
        return new DoDate(
            dayjs(this.date)
                .set("month", month - 1)
                .toDate(),
        );
    }

    /**
     * @param {number} day the day of month to set
     * @returns {DoDate} return new value with day provided
     */
    public setDay(day: number): DoDate {
        return new DoDate(dayjs(this.date).set("date", day).toDate());
    }

    /**
     * @param {number} year the value to set
     * @returns {DoDate} return new value with year provided
     */
    public setJalaliYear(year: number): DoDate {
        return this.withJalali(year, this.monthJalali, this.dayJalali);
    }

    /**
     * @param {number} month the value to set
     * @returns {DoDate} return new value with month provided
     */
    public setJalaliMonth(month: number): DoDate {
        return this.withJalali(this.yearJalali, month, this.dayJalali);
    }

    /**
     * @param {number} day the value to set
     * @returns {DoDate} return new value with day provided
     */
    public setJalaliDay(day: number): DoDate {
        return this.withJalaliTime(this.yearJalali, this.monthJalali, day);
    }

    /**
     * @param {number} hour the value to set
     * @returns {DoDate} return new value with hour provided
     */
    public setHour(hour: number): DoDate {
        return new DoDate(dayjs(this.date).set("hour", hour).toDate());
    }

    /**
     * @param {number} minute the value to set
     * @returns {DoDate} return new value with minute provided
     */
    public setMinute(minute: number): DoDate {
        return new DoDate(dayjs(this.date).set("minute", minute).toDate());
    }

    /**
     * @param {number} second the value to set
     * @returns {DoDate} return new value with second provided
     */
    public setSecond(second: number): DoDate {
        return new DoDate(dayjs(this.date).set("second", second).toDate());
    }

    public toString(): string {
        return this.format(`${defaultFormat}.000`);
    }

    public toJSON(): string {
        return this.toString();
    }

    private withJalaliTime(year: number, month: number, day: number): DoDate {
        // Invalid dates use zero for the cached time fields too.
        const ms = this.date.getMilliseconds() || 0;
        return DoDate.createJalali(year, month, day, this.hour, this.minute, this.second, ms);
    }

    /**
     * build a new DoDate on the given jalali date, keeping the current time.
     * the day is clamped to the length of the target month (months outside 1-12 still roll over).
     */
    private withJalali(year: number, month: number, day: number): DoDate {
        const safeDay = month >= 1 && month <= 12 ? Math.min(day, jalaali.jalaaliMonthLength(year, month)) : day;
        return this.withJalaliTime(year, month, safeDay);
    }

    /**
     * @returns {number} negative, zero or positive when current value is before, equal to or after the provided one
     */
    private compare(date: Date | DoDate, onlyDate: boolean): number {
        const unit = onlyDate ? "day" : "millisecond";
        const d1 = dayjs(this.date).startOf(unit);
        const d2 = dayjs(date instanceof Date ? date : date.date).startOf(unit);
        return d1.valueOf() - d2.valueOf();
    }

    private getJalali(): number[] {
        const jd = jalaali.toJalaali(this.date);
        return [jd.jy, jd.jm, jd.jd];
    }

    private isValidDate(date: Date): boolean {
        return date instanceof Date && date.getTime() === date.getTime();
    }
}

export default DoDate;
