import { describe, expect, test } from "vite-plus/test";

import type { Skills } from "@gs/models/about-skills.model";
import type { TestimonyProps } from "@gs/models/testimonies.server";
import type { SummaryItem } from "@gs/summary";

import { earlierHeading, toLede } from "../Experience";
import {
  abbreviateDegree,
  formatLanguages,
  formatRoleDates,
  groupCaseStudies,
  isEarlier,
  parseMonthYear,
  selectCareer,
  splitBullets,
  toEducationRows,
  toExperienceRole,
  toRecommendations,
  toSkillRows,
  withVisiblePlaceholders,
} from "../model";

const item = (id: string, extra: Partial<SummaryItem> = {}): SummaryItem =>
  ({ id, title: id, model: "career", ...extra }) as SummaryItem;

describe("parseMonthYear", () => {
  test("shortens the month and gives an ISO month", () => {
    expect(parseMonthYear("September 2021")).toEqual({
      label: "Sep 2021",
      iso: "2021-09",
    });
    expect(parseMonthYear("Present")).toBeUndefined();
    expect(parseMonthYear(undefined)).toBeUndefined();
  });
});

describe("formatRoleDates", () => {
  test("an open role is current", () => {
    expect(formatRoleDates("September 2021 - Present")).toEqual({
      when: "Sep 2021 — Present",
      start: "2021-09",
      end: undefined,
      current: true,
    });
  });

  test("a closed role has an end", () => {
    expect(formatRoleDates("January 2019 - December 2020")).toMatchObject({
      when: "Jan 2019 — Dec 2020",
      start: "2019-01",
      end: "2020-12",
      current: false,
    });
  });

  test("falls back to years when the months cannot be read", () => {
    expect(formatRoleDates(undefined, "2016-03-01T00:00:00.000Z")).toEqual({
      when: "2016",
      current: false,
    });
  });
});

describe("splitBullets", () => {
  test("splits dash lists on new lines", () => {
    expect(splitBullets("- One\n- Two.\n- Three")).toEqual([
      "One",
      "Two.",
      "Three",
    ]);
  });

  test("splits sentences glued with dashes", () => {
    expect(
      splitBullets("- Developed apps.- Founded a framework.- Ran training."),
    ).toEqual(["Developed apps.", "Founded a framework.", "Ran training."]);
  });

  test("a plain sentence is one bullet, hyphens inside words stay", () => {
    expect(splitBullets("Developed the UI for the e-commerce store.")).toEqual([
      "Developed the UI for the e-commerce store.",
    ]);
  });

  test("keeps at most four and ignores empty text", () => {
    expect(splitBullets("- a\n- b\n- c\n- d\n- e")).toHaveLength(4);
    expect(splitBullets(undefined)).toEqual([]);
    expect(splitBullets("")).toEqual([]);
  });
});

describe("career", () => {
  test("drafts are never selected", () => {
    const items = [item("a"), item("test", { draft: true })];

    expect(selectCareer(items).map((i) => i.id)).toEqual(["a"]);
  });

  test("roles before 2018 are earlier", () => {
    expect(isEarlier(item("a", { date: "2016-08-01T00:00:00.000Z" }))).toBe(
      true,
    );
    expect(isEarlier(item("b", { date: "2018-09-01T00:00:00.000Z" }))).toBe(
      false,
    );
    expect(isEarlier(item("c"))).toBe(false);
  });

  test("builds a role with organisation, dates and case studies", () => {
    const role = toExperienceRole(
      item("luxus-worldwide", {
        title: "Senior Developer",
        subtitle: "Luxus Worldwide, Helsinki, Finland",
        duration: "January 2021 - August 2021",
        description: "Developed the UI and logic for Nokia Phone web-store.",
      }),
      [{ title: "Nokia", to: "/work/nokia-phones" }],
      {},
    );

    expect(role).toMatchObject({
      title: "Senior Developer",
      org: "Luxus Worldwide · Helsinki",
      when: "Jan 2021 — Aug 2021",
      start: "2021-01",
      current: false,
      bullets: ["Developed the UI and logic for Nokia Phone web-store."],
      caseStudies: [{ title: "Nokia", to: "/work/nokia-phones" }],
    });
  });

  test("an override replaces the stored bullets", () => {
    const role = toExperienceRole(
      item("accenture", { description: "Generic." }),
      [],
      { accenture: { bullets: ["Specific."], placeholders: ["[x]"] } },
    );

    expect(role.bullets).toEqual(["Specific."]);
    expect(role.placeholders).toEqual(["[x]"]);
  });
});

describe("groupCaseStudies", () => {
  test("only published case studies, by role", () => {
    const projects = [
      item("klarna", { association: "accenture", draft: true }),
      item("fa-harmony", { association: "fa-solutions", title: "FA Harmony" }),
      item("misc", { association: "fa-solutions" }),
      item("loose"),
    ];
    const map = groupCaseStudies(
      projects,
      (id) => id === "klarna" || id === "fa-harmony",
    );

    expect([...map.keys()]).toEqual(["fa-solutions"]);
    expect(map.get("fa-solutions")).toEqual([
      { title: "FA Harmony", to: "/work/fa-harmony" },
    ]);
  });
});

describe("earlierHeading", () => {
  test("states the span of the years", () => {
    expect(
      earlierHeading([{ years: "2016 — 2017" }, { years: "2014 — 2015" }]),
    ).toBe("Earlier: design and product, 2014–2017");
    expect(earlierHeading([{ years: "2015" }])).toBe(
      "Earlier: design and product, 2015",
    );
    expect(earlierHeading([])).toBe("Earlier: design and product");
  });
});

describe("toLede", () => {
  test("is the first two sentences of the bio", () => {
    expect(toLede(["One. Two.", "Three."])).toBe("One. Two.");
    expect(toLede([])).toBeUndefined();
  });
});

describe("education", () => {
  const edu = (id: string, extra: Partial<SummaryItem>): SummaryItem =>
    item(id, { model: "education" as SummaryItem["model"], ...extra });

  test("abbreviates degrees and fixes the plural", () => {
    expect(abbreviateDegree("Master of Science - International Design")).toBe(
      "M.Sc. International Design",
    );
    expect(
      abbreviateDegree("Bachelors of Engineering (Honours) - Mechanical"),
    ).toBe("B.E. (Hons) Mechanical");
    expect(abbreviateDegree("Diploma - Art")).toBe("Diploma - Art");
  });

  test("merges a dual degree, hides high school and drafts, keeps the thesis", () => {
    const rows = toEducationRows([
      edu("aalto-idbm", {
        title: "Master of Science - International Design Business Management",
        subtitle: "Aalto University, Helsinki, Finland",
        date: "2021-09-06T00:00:00.000Z",
        duration: "September 2021 - Present",
      }),
      edu("aalto-hcid", {
        title: "Master of Science - HCI",
        subtitle: "Aalto University, Helsinki, Finland",
        date: "2017-08-28T00:00:00.000Z",
        duration: "August 2017 - May 2019",
        links: [{ url: "https://t/1", title: "Master's thesis" }],
      }),
      edu("kth-hcid", {
        title: "Master of Science - HCI",
        subtitle: "KTH Royal Institute of Technology, Stockholm, Sweden",
        date: "2017-08-28T00:00:00.000Z",
        duration: "August 2017 - June 2019",
      }),
      edu("high-school", { title: "High School - CS", date: "2010-04-01" }),
      edu("draft", { title: "x", draft: true }),
    ]);

    expect(rows.map((row) => [row.title, row.school, row.years])).toEqual([
      [
        "M.Sc. International Design Business Management",
        "Aalto University",
        "2021 — Present",
      ],
      [
        "M.Sc. HCI",
        "Aalto University & KTH Royal Institute of Technology",
        "2017 — 2019",
      ],
    ]);
    expect(rows[1]?.thesis).toBe("https://t/1");
  });
});

describe("skills", () => {
  const skills = {
    id: "skills",
    soft: [{ title: "teamwork" }],
    frontend: [{ title: "ReactJS" }, { title: "Remix-run" }],
    backend: [],
    design: [{ title: "Photoshob" }],
    language: [
      { title: "English", level: "advanced" },
      { title: "Hindi", level: "advanced" },
      { title: "Finnish", level: "basic" },
    ],
    tooling: [],
  } as unknown as Skills;

  test("builds the rows in order, fixing names and skipping empty groups", () => {
    expect(toSkillRows(skills)).toEqual([
      {
        label: "Leadership",
        items:
          "Technical architecture · Mentoring · Stakeholder communication · Public speaking",
      },
      { label: "Frontend", items: "React · Remix / React Router" },
      { label: "Design", items: "Photoshop" },
      {
        label: "Languages",
        items: "English and Hindi (advanced) · Finnish (basic)",
      },
    ]);
  });

  test("nothing without skills", () => {
    expect(toSkillRows(undefined)).toEqual([]);
    expect(formatLanguages([])).toBeUndefined();
  });
});

describe("toRecommendations", () => {
  const t = (id: string, content: string, extra = {}): TestimonyProps => ({
    id,
    title: id,
    content,
    ...extra,
  });

  test("keeps the configured order and excerpts without rewording", () => {
    const result = toRecommendations(
      [
        t("b", "One. Two. Three."),
        t("a", "Alpha. Beta.", { date: "2021-03-04" }),
      ],
      [{ id: "a" }, { id: "b", sentences: [0, 2] }, { id: "missing" }],
    );

    expect(result.map((r) => [r.id, r.text, r.year])).toEqual([
      ["a", "Alpha. Beta.", "2021"],
      ["b", "One. […] Three.", undefined],
    ]);
  });

  test("falls back to short recommendations when none is configured", () => {
    const result = toRecommendations(
      [t("long", "x".repeat(400)), t("short", "Great."), t("also", "Fine.")],
      [{ id: "nope" }],
      1,
    );

    expect(result.map((r) => r.id)).toEqual(["short"]);
  });
});

describe("withVisiblePlaceholders", () => {
  const roles = [
    toExperienceRole(item("accenture"), [], {
      accenture: { placeholders: ["[x]"] },
    }),
  ];

  test("removes the prompts for anonymous visitors", () => {
    expect(withVisiblePlaceholders(roles, false)[0]?.placeholders).toEqual([]);
    expect(JSON.stringify(withVisiblePlaceholders(roles, false))).not.toContain(
      "[x]",
    );
  });

  test("keeps them for signed-in editors", () => {
    expect(withVisiblePlaceholders(roles, true)[0]?.placeholders).toEqual([
      "[x]",
    ]);
  });
});
