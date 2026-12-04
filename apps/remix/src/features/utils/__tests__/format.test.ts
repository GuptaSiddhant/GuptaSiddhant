import { describe, expect, test } from "vite-plus/test";

import { ONE_DAY_IN_MS, ONE_HOUR_IN_MS, ONE_MIN_IN_MS } from "@gs/constants";

import {
  capitalize,
  cleanupText,
  formatDate,
  formatDateTime,
  formatList,
  formatTime,
  formatUnit,
  formatYYYYMMDD,
  generateDurationString,
  toKebabCase,
  toTitleCase,
  transformMsToReadableString,
} from "../format";

describe.concurrent("Locale-safe formatting", () => {
  const date = new Date(2020, 3, 10, 10, 25, 30);
  const invalidLocales = ["*", "", "xx-invalid!!", undefined];

  test.each(invalidLocales)(
    "formatDate does not throw for locale %s",
    (locale) => {
      expect(formatDate(date, { locale })).toBe("10 April 2020");
    },
  );

  test.each(invalidLocales)(
    "formatDateTime does not throw for locale %s",
    (locale) => {
      expect(formatDateTime(date, { locale })).toBe("10/04/2020, 10:25:30");
    },
  );

  test.each(invalidLocales)(
    "formatTime does not throw for locale %s",
    (locale) => {
      expect(() => formatTime(date, locale)).not.toThrow();
    },
  );

  test.each(invalidLocales)(
    "formatList does not throw for locale %s",
    (locale) => {
      expect(formatList(["a", "b"], false, locale)).toBe("a and b");
    },
  );

  test("formatDate uses fi-FI when provided a valid locale", () => {
    expect(formatDate(date, { locale: "fi-FI" })).toBe("10. huhtikuuta 2020");
  });
});

describe.concurrent("Formatting date-time", () => {
  const date = new Date(2020, 3, 10, 10, 25, 30);

  test("formatDate", () => {
    expect(formatDate(date)).toMatchInlineSnapshot('"10 April 2020"');
  });

  test("formatDateTime", () => {
    expect(formatDateTime(date)).toMatchInlineSnapshot(
      '"10/04/2020, 10:25:30"',
    );
  });

  test("formatYYYYMMDD", () => {
    expect(formatYYYYMMDD(date)).toMatchInlineSnapshot('"2020-04-10"');
  });

  test("formatYYYYMMDD - undefined", () => {
    expect(formatYYYYMMDD()).toBeUndefined();
  });

  test("formatTime", () => {
    expect(formatTime(date)).toBe("10:25:30");
  });

  test("generateDurationString", () => {
    expect(generateDurationString({ startDate: date.toString() })).toBe(
      "April 2020 - Present",
    );
    expect(
      generateDurationString({
        startDate: date.toString(),
        endDate: "2020-12-01",
      }),
    ).toBe("April 2020 - December 2020");
  });
});

describe.concurrent("Formatting units", () => {
  test("formatUnit - byte=1", () => {
    expect(formatUnit(1, "byte")).toMatchInlineSnapshot('"1 byte"');
  });
  test("formatUnit - byte=2345.67", () => {
    expect(formatUnit(2345.67, "byte")).toMatchInlineSnapshot(
      '"2,345.67 bytes"',
    );
  });

  test("formatUnit - gram=1", () => {
    expect(formatUnit(1, "gram")).toMatchInlineSnapshot('"1 gram"');
  });
  test("formatUnit - gram=2345.67", () => {
    expect(formatUnit(2345.67, "gram")).toMatchInlineSnapshot(
      '"2,345.67 grams"',
    );
  });
});

describe.concurrent("Formatting list", () => {
  const list = ["a", "b", "c"];

  test("formatList - string", () => {
    expect(formatList(list, false)).toMatchInlineSnapshot('"a, b and c"');
  });

  test("formatList - parts", () => {
    expect(formatList(list, true)).toMatchInlineSnapshot(`
      [
        {
          "type": "element",
          "value": "a",
        },
        {
          "type": "literal",
          "value": ", ",
        },
        {
          "type": "element",
          "value": "b",
        },
        {
          "type": "literal",
          "value": " and ",
        },
        {
          "type": "element",
          "value": "c",
        },
      ]
    `);
  });
});

describe.concurrent("Formatting string", () => {
  test("Duration is readable string", () => {
    const duration =
      ONE_DAY_IN_MS * 10 + ONE_HOUR_IN_MS * 6 + ONE_MIN_IN_MS * 39 + 56_789;
    expect(transformMsToReadableString(duration)).toMatchInlineSnapshot(
      '"10 days, 6 hours, 39 minutes and 56.79 seconds"',
    );
  });

  test("Duration is readable string - ones", () => {
    const duration = ONE_DAY_IN_MS + ONE_HOUR_IN_MS + ONE_MIN_IN_MS + 1_000;
    expect(transformMsToReadableString(duration)).toMatchInlineSnapshot(
      '"1 day, 1 hour, 1 minute and 1 second"',
    );
  });

  test("capitalize", () => {
    expect(capitalize("hello world")).toMatchInlineSnapshot('"Hello world"');
  });

  test("toKebabCase", () => {
    expect(toKebabCase("helloWorld 123  000")).toMatchInlineSnapshot(
      '"hello-world-123-000"',
    );
  });

  test("toTitleCase", () => {
    expect(toTitleCase("helloWorld 123  000")).toMatchInlineSnapshot(
      '"Hello world 123 000"',
    );
  });

  test("cleanup text", () => {
    expect(cleanupText("helloâ€”world")).toMatchInlineSnapshot('"hello:world"');
  });

  test("cleanup text - undefined", () => {
    expect(cleanupText()).toBeUndefined();
  });
});
