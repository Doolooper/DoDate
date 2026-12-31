import { expect } from "chai";
import "mocha";
import DoDate from "../src";

describe("constructor", () => {
    it("should return correct Date from date", () => {
        expect(DoDate.fromDate(new Date(2019, 0, 1)).getDate()).to.eql(new Date(2019, 0, 1));
    });

    it("should return correct Date And Time from date", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 1, 10, 10, 10));
        expect(d.getYear()).to.eq(2019);
        expect(d.getMonth()).to.eq(1);
        expect(d.getDay()).to.eq(1);
        expect(d.getHour()).to.eq(10);
        expect(d.getMinute()).to.eq(10);
        expect(d.getSecond()).to.eq(10);
    });
});

describe("add", () => {
    it("should add day", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 1));
        expect(d.addDays(3).getDay()).to.eql(4);
    });
    it("should add month", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 1));
        expect(d.addMonths(3).getMonth()).to.eql(4);
    });
    it("should add year", () => {
        const d = DoDate.fromDate(new Date(2010, 0, 1));
        expect(d.addYears(4).getYear()).to.eql(2014);
    });
});

describe("invalid", () => {
    it("pattern without a month or day should give an invalid value", () => {
        expect(DoDate.parse("2023", "YYYY").isValid()).to.eql(false);
        expect(DoDate.parse("2023-05", "YYYY-MM").isValid()).to.eql(false);
        expect(DoDate.parseJalali("1402-05", "YYYY-MM").isValid()).to.eql(false);
    });

    it("invalid georgian parse", () => {
        const d = DoDate.parse("ABCD");
        expect(d.isValid()).to.eql(false);
    });

    it("invalid georgian parse", () => {
        const d = DoDate.parse("");
        expect(d.isValid()).to.eql(false);
    });

    it("invalid jalali parse", () => {
        const d = DoDate.parseJalali("ABCD");
        expect(d.isValid()).to.eql(false);
    });

    it("invalid jalali parse", () => {
        const d = DoDate.parseJalali("");
        expect(d.isValid()).to.eql(false);
    });
});

describe("add jalali", () => {
    it("should add jalali day", () => {
        const d = DoDate.fromJalali(1397, 1, 1);
        expect(d.addJalaliDays(5).getDayJalali()).to.eql(6);

        expect(d.addJalaliDays(35).getDayJalali()).to.eql(5);
        expect(d.addJalaliDays(35).getMonthJalali()).to.eql(2);

        expect(d.addJalaliDays(380).getDayJalali()).to.eql(16);
        expect(d.addJalaliDays(380).getMonthJalali()).to.eql(1);
        expect(d.addJalaliDays(380).getYearJalali()).to.eql(1398);
    });
    it("should add jalali month", () => {
        const d = DoDate.fromJalali(1397, 1, 1);
        expect(d.addJalaliMonths(3).getMonthJalali()).to.eql(4);
        expect(d.addJalaliMonths(14).getMonthJalali()).to.eql(3);
        expect(d.addJalaliMonths(14).getYearJalali()).to.eql(1398);
    });
    it("should add jalali year", () => {
        const d = DoDate.fromJalali(1397, 1, 1);
        expect(d.addJalaliYears(1).getYearJalali()).to.eql(1398);
    });
});

describe("sub jalali", () => {
    it("should sub jalali day", () => {
        const d = DoDate.fromJalali(1397, 2, 1);
        expect(d.subJalaliDays(5).getDayJalali()).to.eql(27);
    });
    it("should sub jalali month", () => {
        const d = DoDate.fromJalali(1397, 4, 1);
        expect(d.subJalaliMonths(2).getMonthJalali()).to.eql(2);
        expect(d.subJalaliMonths(10).getMonthJalali()).to.eql(6);
        expect(d.subJalaliMonths(12).getMonthJalali()).to.eql(4);
        expect(d.subJalaliMonths(12).getYearJalali()).to.eql(1396);
        expect(d.subJalaliMonths(20).getMonthJalali()).to.eql(8);
        expect(d.subJalaliMonths(20).getYearJalali()).to.eql(1395);
        expect(d.subJalaliMonths(10).getYearJalali()).to.eql(1396);
    });

    it("should sub jalali year", () => {
        const d = DoDate.fromJalali(1397, 1, 1);
        expect(d.subJalaliYears(1).getYearJalali()).to.eql(1396);
    });
});

describe("time", () => {
    it("should return time from jalali", () => {
        const d = DoDate.fromJalali(1397, 1, 1, 22, 12, 14);
        expect(d.getHour()).to.eql(22);
        expect(d.getMinute()).to.eql(12);
        expect(d.getSecond()).to.eql(14);
    });

    it("should return time from string", () => {
        const d = DoDate.parse("2019-01-15 22:12:14");
        expect(d.getHour()).to.eql(22);
        expect(d.getMinute()).to.eql(12);
        expect(d.getSecond()).to.eql(14);
    });
});

describe("startOfMonth", () => {
    it("should return start of the month georgian", () => {
        const d = DoDate.parse("2019-01-15").startOfMonth();
        expect(d.getDate()).to.eql(new Date(2019, 0, 1));
    });

    it("should return start of the month jalali", () => {
        const d = DoDate.fromJalali(1397, 1, 15).startOfMonthJalali();
        expect(d.getDate()).to.eql(DoDate.fromJalali(1397, 1, 1).getDate());
    });
});

describe("endOfMonth", () => {
    it("should return end of the month georgian", () => {
        const d = DoDate.parse("2019-01-15").endOfMonth();
        expect(d.getDate().toLocaleDateString()).to.be.equal(new Date(2019, 0, 31).toLocaleDateString());
    });

    it("should return end of the month jalali", () => {
        const d = DoDate.fromJalali(1397, 1, 15).endOfMonthJalali();
        expect(d.getDate()).to.eql(DoDate.fromJalali(1397, 1, 31).getDate());
    });
});

describe("format", () => {
    it("should return formatted georgian date", () => {
        const d = DoDate.parse("2019-01-15");
        expect(d.format("MM/DD/YYYY")).to.be.equal("01/15/2019");
    });

    it("should return formatted jalali date", () => {
        const d = DoDate.fromJalali(1397, 1, 1);
        expect(d.formatJalali("YYYY/MM/DD")).to.be.equal("1397/01/01");
    });

    it("should return formatted georgian full date", () => {
        const d = DoDate.parse("2019-01-15 22:13:15");
        expect(d.format("YYYY/MM/DD hh:mm:ss a")).to.be.equal("2019/01/15 10:13:15 pm");

        expect(d.format("YYYY/MM/DD HH:mm:ss")).to.be.equal("2019/01/15 22:13:15");
    });

    it("should return formatted jalali full date", () => {
        const d1 = DoDate.fromJalali(1397, 1, 1, 22, 13, 15);
        const d2 = DoDate.fromJalali(1397, 1, 1, 10, 13, 15);
        expect(d1.formatJalali("YYYY/MM/DD hh:mm:ss a")).to.be.equal("1397/01/01 10:13:15 ب.ظ.");

        expect(d2.formatJalali("YYYY/MM/DD hh:mm:ss a")).to.be.equal("1397/01/01 10:13:15 ق.ظ.");

        expect(d1.formatJalali("YYYY/MM/DD HH:mm:ss")).to.be.equal("1397/01/01 22:13:15");
        expect(d1.formatJalali("YYYY/MM/DD HH:mm:ss")).to.be.equal("1397/01/01 22:13:15");

        expect(d2.formatJalali("YYYY/MM/DD HH:mm:ss")).to.be.equal("1397/01/01 10:13:15");
        expect(d2.formatJalali("YYYY/MM/DD HH:mm:ss")).to.be.equal("1397/01/01 10:13:15");
    });

    it("should return name of jalali month", () => {
        const d1 = DoDate.fromJalali(1397, 1, 1);
        const d2 = DoDate.fromJalali(1397, 2, 1);
        expect(d1.formatJalali("MMM")).to.be.equal("فروردین");
        expect(d2.formatJalali("MMMM")).to.be.equal("اردیبهشت");
    });

    it("should return name of jalali weekday", () => {
        const d = DoDate.fromJalali(1398, 3, 22);
        expect(d.formatJalali("dd")).to.be.equal("چهارشنبه");
        expect(d.formatJalali("d")).to.be.equal("چ");
    });
});

describe("days Of Week", () => {
    it("return day of week", () => {
        const d1 = DoDate.parse("2020-05-12").dayOfWeek();
        expect(d1).to.be.equal(2);

        const d2 = DoDate.parse("2020-05-13").dayOfWeek();
        expect(d2).to.be.equal(3);

        const d3 = DoDate.parse("2020-05-14").dayOfWeek();
        expect(d3).to.be.equal(4);

        const d4 = DoDate.parse("2020-05-15").dayOfWeek();
        expect(d4).to.be.equal(5);

        const d5 = DoDate.parse("2020-05-16").dayOfWeek();
        expect(d5).to.be.equal(6);

        const d6 = DoDate.parse("2020-05-17").dayOfWeek();
        expect(d6).to.be.equal(0);

        const d7 = DoDate.parse("2020-05-18").dayOfWeek();
        expect(d7).to.be.equal(1);
    });
    it("return day of jalali week", () => {
        const d1 = DoDate.fromJalali(1399, 2, 6).dayOfWeekJalali();
        expect(d1).to.be.equal(0);

        const d2 = DoDate.fromJalali(1399, 2, 7).dayOfWeekJalali();
        expect(d2).to.be.equal(1);

        const d3 = DoDate.fromJalali(1399, 2, 8).dayOfWeekJalali();
        expect(d3).to.be.equal(2);

        const d4 = DoDate.fromJalali(1399, 2, 9).dayOfWeekJalali();
        expect(d4).to.be.equal(3);

        const d5 = DoDate.fromJalali(1399, 2, 10).dayOfWeekJalali();
        expect(d5).to.be.equal(4);

        const d6 = DoDate.fromJalali(1399, 2, 11).dayOfWeekJalali();
        expect(d6).to.be.equal(5);

        const d7 = DoDate.fromJalali(1399, 2, 12).dayOfWeekJalali();
        expect(d7).to.be.equal(6);
    });
});

describe("leap year", () => {
    it("is leap year", () => {
        const d = DoDate.isLeapYear(2012);
        expect(d).to.be.equal(true);
    });
    it("is not leap year", () => {
        const d = DoDate.isLeapYear(2019);
        expect(d).to.be.equal(false);
    });

    it("is leap year by date", () => {
        const d = DoDate.isLeapYear(new Date("2012-02-25"));
        expect(d).to.be.equal(true);
    });
    it("is not leap year by date", () => {
        const d = DoDate.isLeapYear(new Date("2019-02-25"));
        expect(d).to.be.equal(false);
    });

    it("is jalali leap year", () => {
        const d = DoDate.isLeapYearJalali(1403);
        expect(d).to.be.equal(true);
    });
    it("is not jalali leap year", () => {
        const d = DoDate.isLeapYearJalali(1398);
        expect(d).to.be.equal(false);
    });

    it("is jalali leap year by date", () => {
        const d = DoDate.isLeapYearJalali(new Date("2025-02-25"));
        expect(d).to.be.equal(true);
    });
    it("is not jalali leap year by date", () => {
        const d = DoDate.isLeapYearJalali(new Date("2019-02-25"));
        expect(d).to.be.equal(false);
    });
});

describe("parse date", () => {
    it("should parse jalaali date", () => {
        const d = DoDate.parseJalali("1389-10-12");
        expect(d.formatJalali("YYYY/MM/DD")).to.be.equal("1389/10/12");
    });
    it("should parse geo date", () => {
        const d = DoDate.parse("2019-01-12");
        expect(d.format("YYYY/MM/DD")).to.be.equal("2019/01/12");
    });
    it("should return correct Date from array number", () => {
        expect(DoDate.fromJalali(1397, 10, 11).getDate()).to.eql(new Date(2019, 0, 1));
    });
});

describe("parse date with format", () => {
    it("should parse jalaali without time", () => {
        const d = DoDate.parse("2010-05-02", "YYYY-DD-MM");
        expect(d.format("YYYY/MM/DD")).to.be.equal("2010/02/05");
    });
    it("should parse jalaali to geo with time", () => {
        const d = DoDate.parse("2019/05/02 12:50", "YYYY/MM/DD hh:mm");
        expect(d.format("YYYY/MM/DD hh:mm")).to.be.equal("2019/05/02 12:50");
    });

    it("should parse geo to jalaali with time", () => {
        const d = DoDate.parseJalali("1389-02-12 12:05", "YYYY-MM-DD hh:mm");
        expect(d.formatJalali("YYYY/MM/DD hh:mm")).to.be.equal("1389/02/12 12:05");
    });
    it("should parse geo to jalaali without time", () => {
        const d = DoDate.parseJalali("1398-02-12", "YYYY-MM-DD");
        expect(d.formatJalali("YYYY/MM/DD")).to.be.equal("1398/02/12");
    });
    it("should parse geo to jalaali with 24h time", () => {
        const d = DoDate.parseJalali("1389-02-12 22:05", "YYYY-MM-DD HH:mm");
        expect(d.formatJalali("YYYY/MM/DD hh:mm")).to.be.equal("1389/02/12 10:05");
        expect(d.formatJalali("YYYY/MM/DD HH:mm")).to.be.equal("1389/02/12 22:05");
    });
    it("should read AM/PM with hh and h", () => {
        expect(DoDate.parse("2023-03-21 02:30 PM", "YYYY-MM-DD hh:mm A").format("YYYY-MM-DD HH:mm")).to.equal(
            "2023-03-21 14:30",
        );
        expect(DoDate.parse("2023-03-21 12:05 am", "YYYY-MM-DD hh:mm a").getHour()).to.equal(0);
        expect(DoDate.parse("2023-03-21 12:05 p.m.", "YYYY-MM-DD hh:mm a").getHour()).to.equal(12);
        expect(DoDate.parse("2023-03-21 9:05 AM", "YYYY-MM-DD h:mm A").getHour()).to.equal(9);
        const j = DoDate.parseJalali("1402/01/05 08:15 ب.ظ.", "YYYY/MM/DD hh:mm a");
        expect(j.formatJalali("YYYY/MM/DD HH:mm")).to.equal("1402/01/05 20:15");
        expect(DoDate.parseJalali("1402/01/05 08:15 ق.ظ.", "YYYY/MM/DD hh:mm a").getHour()).to.equal(8);
    });
    it("should round-trip formatJalali output with a", () => {
        const d = DoDate.fromJalali(1402, 7, 3, 17, 40);
        const pattern = "YYYY/MM/DD hh:mm a";
        expect(DoDate.parseJalali(d.formatJalali(pattern), pattern).isEqual(d)).to.equal(true);
    });
    it("should be invalid when the AM/PM marker is missing", () => {
        expect(DoDate.parse("2023-03-21 02:30 XM", "YYYY-MM-DD hh:mm A").isValid()).to.equal(false);
    });
    it("should read unpadded values with single-letter tokens", () => {
        expect(DoDate.parseJalali("1402/1/5", "YYYY/M/D").formatJalali("YYYY/MM/DD")).to.equal("1402/01/05");
        expect(DoDate.parseJalali("1402/10/5", "YYYY/M/D").formatJalali("YYYY/MM/DD")).to.equal("1402/10/05");
        expect(DoDate.parseJalali("1402/01/05", "YYYY/M/D").formatJalali("YYYY/MM/DD")).to.equal("1402/01/05");
        expect(DoDate.parse("5/3/2023 7:4:9", "D/M/YYYY H:m:s").format("YYYY-MM-DD HH:mm:ss")).to.equal(
            "2023-03-05 07:04:09",
        );
    });
    it("should be invalid when the input does not match the pattern", () => {
        expect(DoDate.parse("2023/3/21", "YYYY/MM/DD").isValid()).to.equal(false);
        expect(DoDate.parse("19/05/02", "DD/MM/YYYY").isValid()).to.equal(false);
        expect(DoDate.parse("2023-03-xx", "YYYY-MM-DD").isValid()).to.equal(false);
    });
    it("should skip [escaped] text in the pattern", () => {
        expect(DoDate.parse("2023-03-21 at 14:30", "YYYY-MM-DD [at] HH:mm").format("HH:mm")).to.equal("14:30");
    });
});

describe("comparison", () => {
    it("should return true if one date is smaller than the other", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1);
        const d2 = DoDate.fromJalali(1398, 1, 2);
        expect(d2.isAfter(d1, true)).to.be.equal(true);
        expect(d1.isAfter(d2, true)).to.be.equal(false);
    });

    it("should return true if one date is smaller than the other", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1);
        const d2 = DoDate.fromJalali(1398, 1, 1);
        expect(d2.isAfterOrEqual(d1, true)).to.be.equal(true);
        expect(d1.isAfterOrEqual(d2, true)).to.be.equal(true);
    });

    it("should return true if one date is bigger than the other", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1);
        const d2 = DoDate.fromJalali(1398, 1, 2);
        expect(d2.isBefore(d1, true)).to.be.equal(false);
        expect(d1.isBefore(d2, true)).to.be.equal(true);
    });

    it("should return true if one date is bigger or equal than the other", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1);
        const d2 = DoDate.fromJalali(1398, 1, 1);
        expect(d2.isBeforeOrEqual(d1, true)).to.be.equal(true);
        expect(d1.isBeforeOrEqual(d2, true)).to.be.equal(true);
    });
});

describe("week of year", () => {
    it("should get correct number of week of year", () => {
        const d1 = DoDate.fromDate(new Date(2019, 0, 1));
        expect(d1.weekOfYear()).to.be.equal(1);

        const d2 = DoDate.fromDate(new Date(2019, 0, 8));
        expect(d2.weekOfYear()).to.be.equal(2);

        const d3 = DoDate.fromDate(new Date(2021, 2, 27));
        expect(d3.weekOfYear()).to.be.equal(13);
    });

    it("should get correct number of week of jalali year", () => {
        const d1 = DoDate.fromJalali(1400, 1, 1);
        expect(d1.weekOfYearJalali()).to.be.equal(1);

        const d2 = DoDate.fromJalali(1400, 1, 8);
        expect(d2.weekOfYearJalali()).to.be.equal(2);

        const d3 = DoDate.fromJalali(1400, 1, 31);
        expect(d3.weekOfYearJalali()).to.be.equal(5);

        const d4 = DoDate.fromJalali(1400, 2, 2);
        expect(d4.weekOfYearJalali()).to.be.equal(5);

        const d5 = DoDate.fromJalali(1400, 4, 1);
        expect(d5.weekOfYearJalali()).to.be.equal(14);

        const d6 = DoDate.fromJalali(1400, 7, 20);
        expect(d6.weekOfYearJalali()).to.be.equal(30);

        const d7 = DoDate.fromJalali(1400, 8, 9);
        expect(d7.weekOfYearJalali()).to.be.equal(33);
    });

    it("should start jalali weeks on Saturday", () => {
        // 1402/01/01 is a Tuesday: week 1 is Tuesday to Friday, week 2 starts on Saturday 1402/01/05
        expect(DoDate.fromJalali(1402, 1, 1).weekOfYearJalali()).to.equal(1);
        expect(DoDate.fromJalali(1402, 1, 4).weekOfYearJalali()).to.equal(1);
        expect(DoDate.fromJalali(1402, 1, 5).weekOfYearJalali()).to.equal(2);
        expect(DoDate.fromJalali(1402, 1, 11).weekOfYearJalali()).to.equal(2);
        expect(DoDate.fromJalali(1402, 1, 12).weekOfYearJalali()).to.equal(3);
        // 1403/12/30, the last day of a leap year that starts on a Wednesday
        expect(DoDate.fromJalali(1403, 12, 30).weekOfYearJalali()).to.equal(53);
        // 1399 is a leap year that starts on a Friday, so its last day is in week 54
        expect(DoDate.fromJalali(1399, 1, 1).weekOfYearJalali()).to.equal(1);
        expect(DoDate.fromJalali(1399, 1, 2).weekOfYearJalali()).to.equal(2);
        expect(DoDate.fromJalali(1399, 12, 30).weekOfYearJalali()).to.equal(54);
    });
});

describe("day of year", () => {
    it("should get correct number of day of year", () => {
        const d1 = DoDate.fromDate(new Date(2019, 0, 1));
        expect(d1.dayOfYear()).to.be.equal(1);

        const d2 = DoDate.fromDate(new Date(2019, 0, 8));
        expect(d2.dayOfYear()).to.be.equal(8);

        const d3 = DoDate.fromDate(new Date(2021, 2, 27));
        expect(d3.dayOfYear()).to.be.equal(86);
    });

    it("should get correct number of day of jalali year", () => {
        const d1 = DoDate.fromJalali(1400, 1, 1);
        expect(d1.dayOfYearJalali()).to.be.equal(1);

        const d2 = DoDate.fromJalali(1400, 1, 31);
        expect(d2.dayOfYearJalali()).to.be.equal(31);

        const d3 = DoDate.fromJalali(1400, 3, 31);
        expect(d3.dayOfYearJalali()).to.be.equal(93);
    });
});

describe("json", () => {
    it("should return iso string from jalali", () => {
        const d = DoDate.fromJalali(1399, 1, 1, 10, 10, 10);
        expect(JSON.stringify(d)).to.be.equal('"2020-03-20T10:10:10.000"');
    });

    it("should return iso string from date", () => {
        const d = DoDate.fromDate(new Date(2010, 1, 1, 10, 10, 10));
        expect(JSON.stringify(d)).to.be.equal('"2010-02-01T10:10:10.000"');
    });
});

describe("sub gregorian", () => {
    it("should sub days, months and years", () => {
        const d = DoDate.fromDate(new Date(2019, 4, 10, 8, 30));
        expect(d.subDays(3).getDate()).to.eql(new Date(2019, 4, 7, 8, 30));
        expect(d.subMonths(5).getDate()).to.eql(new Date(2018, 11, 10, 8, 30));
        expect(d.subYears(2).getDate()).to.eql(new Date(2017, 4, 10, 8, 30));
    });
});

describe("jalali month arithmetic across years", () => {
    const f = (d: DoDate) => d.formatJalali("YYYY/MM/DD");
    it("should add jalali months ending in Esfand", () => {
        expect(f(DoDate.fromJalali(1402, 12, 5).addJalaliMonths(12))).to.eq("1403/12/05");
        expect(f(DoDate.fromJalali(1402, 6, 5).addJalaliMonths(6))).to.eq("1402/12/05");
        expect(f(DoDate.fromJalali(1402, 6, 5).addJalaliMonths(-6))).to.eq("1401/12/05");
    });
    it("should sub jalali months ending in Esfand or crossing years", () => {
        expect(f(DoDate.fromJalali(1402, 3, 5).subJalaliMonths(3))).to.eq("1401/12/05");
        expect(f(DoDate.fromJalali(1402, 1, 5).subJalaliMonths(13))).to.eq("1400/12/05");
        expect(f(DoDate.fromJalali(1402, 1, 5).subJalaliMonths(-2))).to.eq("1402/03/05");
    });
    it("should clamp the day to the length of the target month", () => {
        expect(f(DoDate.fromJalali(1402, 6, 31).addJalaliMonths(1))).to.eq("1402/07/30");
        expect(f(DoDate.fromJalali(1402, 1, 31).subJalaliMonths(2))).to.eq("1401/11/30");
        expect(f(DoDate.fromJalali(1403, 12, 30).addJalaliYears(1))).to.eq("1404/12/29");
        expect(f(DoDate.fromJalali(1403, 12, 30).subJalaliYears(1))).to.eq("1402/12/29");
    });
    it("should keep the time", () => {
        const d = DoDate.fromJalali(1402, 12, 5, 9, 15, 20).addJalaliMonths(1);
        expect(d.formatJalali("YYYY/MM/DD HH:mm:ss")).to.eq("1403/01/05 09:15:20");
    });
});

describe("setters", () => {
    it("setMonth should take a 1-based month", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 15));
        expect(d.setMonth(4).getMonth()).to.eq(4);
        expect(d.setMonth(4).getDay()).to.eq(15);
    });
    it("setDay should set the day of month", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 15));
        expect(d.setDay(3).getDate()).to.eql(new Date(2019, 0, 3));
    });
    it("setters should not change the original", () => {
        const d = DoDate.fromDate(new Date(2019, 0, 15));
        d.setDay(3);
        d.setMonth(5);
        expect(d.getDate()).to.eql(new Date(2019, 0, 15));
    });
});

describe("comparison with onlyDate", () => {
    it("should ignore time without changing either value", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1, 10, 0, 0);
        const d2 = DoDate.fromJalali(1398, 1, 1, 20, 0, 0);
        const raw = new Date(2019, 2, 21, 23, 0, 0);
        expect(d1.isEqual(d2, true)).to.eq(true);
        expect(d1.isAfter(d2, true)).to.eq(false);
        expect(d1.isBefore(d2, true)).to.eq(false);
        expect(d1.isAfterOrEqual(d2, true)).to.eq(true);
        expect(d1.isBeforeOrEqual(raw, true)).to.eq(true);
        expect(d1.getDate().getHours()).to.eq(10);
        expect(d2.getDate().getHours()).to.eq(20);
        expect(raw.getHours()).to.eq(23);
    });
    it("should compare time when onlyDate is false", () => {
        const d1 = DoDate.fromJalali(1398, 1, 1, 10, 0, 0);
        const d2 = DoDate.fromJalali(1398, 1, 1, 20, 0, 0);
        expect(d1.isBefore(d2)).to.eq(true);
        expect(d2.isAfter(d1)).to.eq(true);
        expect(d1.isEqual(d2)).to.eq(false);
    });
});

describe("formatJalali 12-hour clock", () => {
    it("should print 12 for midnight and noon and mark noon as PM", () => {
        expect(DoDate.fromJalali(1402, 1, 1, 0, 5).formatJalali("hh:mm a")).to.eq("12:05 ق.ظ.");
        expect(DoDate.fromJalali(1402, 1, 1, 12, 5).formatJalali("hh:mm a")).to.eq("12:05 ب.ظ.");
        expect(DoDate.fromJalali(1402, 1, 1, 9, 5).formatJalali("hh:mm a")).to.eq("09:05 ق.ظ.");
        expect(DoDate.fromJalali(1402, 1, 1, 14, 5).formatJalali("hh:mm a")).to.eq("02:05 ب.ظ.");
    });
});

describe("invalid jalali input", () => {
    it("should return an invalid DoDate instead of throwing", () => {
        expect(DoDate.fromJalali(4000, 1, 1).isValid()).to.eq(false);
        expect(DoDate.fromJalali(NaN, 1, 1).isValid()).to.eq(false);
        expect(DoDate.parseJalali("1402/xx/01", "YYYY/MM/DD").isValid()).to.eq(false);
        expect(DoDate.fromJalali(1403, 12, 30).isValid()).to.eq(true);
    });
    it("should still roll an out-of-range day over into the next month", () => {
        expect(DoDate.fromJalali(1402, 7, 31).formatJalali("YYYY/MM/DD")).to.eq("1402/08/01");
    });
});

describe("immutability", () => {
    it("fromDate should not be affected by later changes to the input Date", () => {
        const input = new Date(2023, 2, 21, 10, 0, 0);
        const d = DoDate.fromDate(input);
        input.setFullYear(1999);
        expect(d.getDate()).to.eql(new Date(2023, 2, 21, 10, 0, 0));
        expect(d.toString()).to.eq("2023-03-21T10:00:00.000");
    });
    it("changing the Date returned by getDate should not change the instance", () => {
        const d = DoDate.fromJalali(1402, 1, 1, 10);
        d.getDate().setFullYear(1999);
        expect(d.getYear()).to.eq(2023);
        expect(d.toString()).to.eq("2023-03-21T10:00:00.000");
        expect(d.getDate()).to.not.equal(d.getDate());
    });
    it("non-Date input to fromDate should give an invalid DoDate", () => {
        expect(DoDate.fromDate("2023-01-01" as unknown as Date).isValid()).to.eq(false);
    });
});

describe("formatJalali literal text", () => {
    const d = DoDate.fromJalali(1402, 1, 1, 14, 30, 5);
    it("should keep letters that are not tokens", () => {
        // like dayjs format(), letters that are tokens ("a" in "at") still need [brackets]
        expect(d.formatJalali("YYYY-MM-DD at HH:mm")).to.eq("1402-01-01 ب.ظ.t 14:30");
        expect(d.formatJalali("YYYY-MM-DD [at] HH:mm")).to.eq("1402-01-01 at 14:30");
        expect(d.formatJalali("YYYY-MM-DDTHH:mm:ss")).to.eq("1402-01-01T14:30:05");
        expect(d.formatJalali("روز D MMMM")).to.eq("روز 1 فروردین");
    });
    it("should copy text in [brackets] without the brackets", () => {
        expect(d.formatJalali("[Date:] YYYY/MM/DD [at] HH:mm")).to.eq("Date: 1402/01/01 at 14:30");
        expect(d.formatJalali("[YYYY] YYYY")).to.eq("YYYY 1402");
        expect(d.formatJalali("[]YYYY")).to.eq("1402");
    });
    it("should treat a lone [ as text", () => {
        expect(d.formatJalali("[YYYY")).to.eq("[1402");
    });
    it("should return Invalid Date for an invalid value, like format()", () => {
        const invalid = DoDate.parseJalali("not a date");
        expect(invalid.formatJalali("YYYY/MM/DD")).to.eq("Invalid Date");
        expect(invalid.format("YYYY/MM/DD")).to.eq("Invalid Date");
    });
});

describe("now", () => {
    it("should return the current date and time", () => {
        const before = Date.now();
        const d = DoDate.now();
        const after = Date.now();
        expect(d.isValid()).to.eq(true);
        expect(d.getDate().getTime()).to.be.within(before, after);
    });
});

describe("leap year on an instance", () => {
    it("isLeapYear should check the Gregorian year of the value", () => {
        expect(DoDate.fromDate(new Date(2024, 5, 1)).isLeapYear()).to.eq(true);
        expect(DoDate.fromDate(new Date(2023, 5, 1)).isLeapYear()).to.eq(false);
    });
    it("isLeapYearJalali should check the Jalali year of the value", () => {
        expect(DoDate.fromJalali(1403, 6, 1).isLeapYearJalali()).to.eq(true);
        expect(DoDate.fromJalali(1402, 6, 1).isLeapYearJalali()).to.eq(false);
    });
});

describe("gregorian setters", () => {
    const d = DoDate.fromDate(new Date(2023, 2, 21, 10, 20, 30));
    it("setYear should change only the year", () => {
        expect(d.setYear(2025).getDate()).to.eql(new Date(2025, 2, 21, 10, 20, 30));
    });
    it("setYear should clamp Feb 29 in a common year", () => {
        expect(
            DoDate.fromDate(new Date(2024, 1, 29))
                .setYear(2023)
                .getDate(),
        ).to.eql(new Date(2023, 1, 28));
    });
    it("setHour, setMinute and setSecond should change only that part", () => {
        expect(d.setHour(23).getDate()).to.eql(new Date(2023, 2, 21, 23, 20, 30));
        expect(d.setMinute(5).getDate()).to.eql(new Date(2023, 2, 21, 10, 5, 30));
        expect(d.setSecond(59).getDate()).to.eql(new Date(2023, 2, 21, 10, 20, 59));
    });
    it("setters should return a new value", () => {
        d.setYear(2000);
        d.setHour(1);
        expect(d.getDate()).to.eql(new Date(2023, 2, 21, 10, 20, 30));
    });
});

describe("Jalali date changes with milliseconds", () => {
    const input = new Date(2023, 2, 21, 10, 20, 30, 789);
    const d = DoDate.fromDate(input);

    it("should keep the same instant when adding or subtracting zero", () => {
        for (const result of [
            d.addJalaliDays(0),
            d.subJalaliDays(0),
            d.addJalaliMonths(0),
            d.subJalaliMonths(0),
            d.addJalaliYears(0),
            d.subJalaliYears(0),
        ]) {
            expect(result.isEqual(d)).to.eq(true);
        }
    });

    it("should keep the full time when setting a different day, month or year", () => {
        expect(d.setJalaliDay(2).getDate()).to.eql(new Date(2023, 2, 22, 10, 20, 30, 789));
        expect(d.setJalaliMonth(2).getDate()).to.eql(new Date(2023, 3, 21, 10, 20, 30, 789));
        expect(d.setJalaliYear(1403).getDate()).to.eql(new Date(2024, 2, 20, 10, 20, 30, 789));
        expect(d.getDate()).to.eql(input);
    });
});

describe("jalali setters", () => {
    const d = DoDate.fromJalali(1402, 6, 15, 10, 20, 30);
    const f = (x: DoDate) => x.formatJalali("YYYY/MM/DD HH:mm:ss");
    it("setJalaliYear, setJalaliMonth and setJalaliDay should change only that part and keep the time", () => {
        expect(f(d.setJalaliYear(1405))).to.eq("1405/06/15 10:20:30");
        expect(f(d.setJalaliMonth(11))).to.eq("1402/11/15 10:20:30");
        expect(f(d.setJalaliDay(3))).to.eq("1402/06/03 10:20:30");
    });
    it("setJalaliDay past the end of the month should roll over, like setDay", () => {
        expect(f(DoDate.fromJalali(1402, 7, 1).setJalaliDay(31))).to.eq("1402/08/01 00:00:00");
    });
    it("setJalaliYear should clamp 30 Esfand in a common year, like setYear", () => {
        expect(f(DoDate.fromJalali(1403, 12, 30).setJalaliYear(1404))).to.eq("1404/12/29 00:00:00");
    });
    it("setJalaliMonth should clamp day 31 in a 30-day month, like setMonth", () => {
        expect(f(DoDate.fromJalali(1402, 6, 31).setJalaliMonth(7))).to.eq("1402/07/30 00:00:00");
        expect(f(DoDate.fromJalali(1402, 6, 31).setJalaliMonth(12))).to.eq("1402/12/29 00:00:00");
    });
    it("setJalaliMonth outside 1-12 should still roll over into the next or previous year", () => {
        const g = (x: DoDate) => x.formatJalali("YYYY/MM/DD");
        expect(g(DoDate.fromJalali(1402, 6, 15).setJalaliMonth(13))).to.eq(g(DoDate.fromJalali(1402, 13, 15)));
        expect(g(DoDate.fromJalali(1402, 6, 15).setJalaliMonth(0))).to.eq(g(DoDate.fromJalali(1402, 0, 15)));
        expect(g(DoDate.fromJalali(1402, 6, 15).setJalaliMonth(0))).to.match(/^1401\/12\//);
    });
});

describe("formatJalali single-letter tokens", () => {
    it("should print unpadded values", () => {
        const d = DoDate.fromJalali(1402, 1, 5, 9, 7, 3);
        expect(d.formatJalali("YY M D H m s h")).to.eq("02 1 5 9 7 3 09");
    });
});

describe("two-digit years", () => {
    const realNow = Date.now;
    const at = (date: Date) => {
        Date.now = () => date.getTime();
    };
    afterEach(() => {
        Date.now = realNow;
    });
    it("parse should take the century from the current Gregorian year", () => {
        at(new Date(2026, 11, 2));
        expect(DoDate.parse("23-03-21", "YY-MM-DD").getDate()).to.eql(new Date(2023, 2, 21));
    });
    it("parseJalali should take the century from the current Jalali year", () => {
        at(new Date(2026, 11, 2)); // 1405/09/11
        expect(DoDate.parseJalali("02/01/01", "YY/MM/DD").formatJalali("YYYY/MM/DD")).to.eq("1402/01/01");
    });
    it("parseJalali should use the right Jalali century just after Nowruz 1400", () => {
        at(new Date(2021, 2, 25)); // 1400/01/05
        expect(DoDate.parseJalali("00/01/10", "YY/MM/DD").formatJalali("YYYY/MM/DD")).to.eq("1400/01/10");
    });
});
