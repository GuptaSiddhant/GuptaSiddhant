import { describe, expect, test } from "vite-plus/test";

import type { SummaryItem } from "@gs/summary";

import {
  CASE_STUDIES,
  CASE_STUDY_IDS,
  getCaseStudyConfig,
} from "../case-studies";
import {
  buildAssociations,
  buildCaseStudyView,
  extractCaseStudyToc,
  firstSentence,
  formatTimeline,
  getNextCase,
  partitionWork,
  repairEncoding,
  splitMdxAfterHeading,
  toArchiveEntry,
  toCaseEntry,
  toNextCase,
  toProjectLinks,
  toStackRows,
} from "../model";

const item = (
  id: string,
  extra: Partial<Omit<SummaryItem, "model">> & { model?: string } = {},
): SummaryItem =>
  ({ id, title: id, model: "projects", ...extra }) as unknown as SummaryItem;

const job = (id: string, title: string, subtitle: string): SummaryItem =>
  item(id, { model: "career", title, subtitle });

describe("case-study config", () => {
  test("ids are in order, and lookups ignore prototype keys", () => {
    expect(CASE_STUDY_IDS[0]).toBe("klarna");
    expect(CASE_STUDY_IDS).toHaveLength(Object.keys(CASE_STUDIES).length);
    expect(getCaseStudyConfig("fa-harmony")?.order).toBe(2);
    expect(getCaseStudyConfig("toString")).toBeUndefined();
    expect(getCaseStudyConfig("sybury-os")).toBeUndefined();
  });
});

describe("text helpers", () => {
  test("repairEncoding fixes mis-decoded dashes and quotes, nothing else", () => {
    expect(repairEncoding("sorting â€” filtering")).toBe("sorting — filtering");
    expect(repairEncoding("a â€“ b â€™s")).toBe("a – b ’s");
    expect(repairEncoding("plain — text")).toBe("plain — text");
    expect(repairEncoding(undefined)).toBeUndefined();
  });

  test("firstSentence takes the first sentence and drops stored \\n", () => {
    expect(
      firstSentence(
        "Avta is a tool which assists people. \\nIt allows user to know.",
      ),
    ).toBe("Avta is a tool which assists people.");
    expect(firstSentence("No full stop here")).toBe("No full stop here");
    expect(firstSentence("Inc. is fine. Second.")).toBe("Inc. is fine.");
    expect(firstSentence("  ")).toBeUndefined();
    expect(firstSentence()).toBeUndefined();
  });

  test("formatTimeline uses an en dash and collapses equal ends", () => {
    expect(formatTimeline("April 2021 - June 2021")).toBe(
      "April 2021 – June 2021",
    );
    expect(formatTimeline("October 2021 - Present")).toBe(
      "October 2021 – Present",
    );
    expect(formatTimeline("May 2020 - May 2020")).toBe("May 2020");
    expect(formatTimeline(undefined)).toBeUndefined();
  });
});

describe("partitionWork", () => {
  test("case studies follow the configured order, the rest keep their order", () => {
    const items = [
      item("react-table-ui"),
      item("arcadia"),
      item("fa-harmony"),
      item("avta"),
      item("klarna"),
    ];
    const { cases, archive } = partitionWork(items);

    expect(cases.map((i) => i.id)).toEqual([
      "klarna",
      "fa-harmony",
      "react-table-ui",
    ]);
    expect(archive.map((i) => i.id)).toEqual(["arcadia", "avta"]);
  });

  test("a case study that is not in the list (draft) is simply absent", () => {
    expect(partitionWork([item("avta")]).cases).toEqual([]);
  });
});

describe("entries", () => {
  const associations = buildAssociations([
    job(
      "fa-solutions",
      "UI and Frontend Developer",
      "FA Solutions, Helsinki, Finland",
    ),
    item("aalto", {
      model: "education",
      title: "MSc - HCID",
      subtitle: "Aalto University, Helsinki",
    }),
  ]);

  test("associations: a job has a role, a school does not", () => {
    expect(associations.get("fa-solutions")).toEqual({
      id: "fa-solutions",
      name: "FA Solutions",
      role: "UI and Frontend Developer",
    });
    expect(associations.get("aalto")?.role).toBeUndefined();
    expect(associations.get("aalto")?.name).toBe("Aalto University");
  });

  test("case entry: role from the association, stack from the tags", () => {
    const entry = toCaseEntry(
      item("fa-harmony", {
        description: "React meta-framework for building enteprise apps.",
        duration: "September 2019 - December 2020",
        date: "2019-09-01T00:00:00.000Z",
        tags: ["react", "typescript", "design", "sketch"],
        cover: "/fa-harmony/cover.jpg",
        association: "fa-solutions",
      }),
      getCaseStudyConfig("fa-harmony")!,
      associations.get("fa-solutions"),
    );

    expect(entry.to).toBe("/work/fa-harmony");
    expect(entry.summary).toBe(
      "React meta-framework for building enterprise applications for FA Solutions.",
    );
    expect(entry.meta).toEqual(["FA Solutions", "2019 — 2020"]);
    expect(entry.facts).toEqual([
      { label: "Role", value: "UI and Frontend Developer" },
      { label: "Stack", value: "React, TypeScript" },
    ]);
    expect(entry.type).toBe("engineering");
    expect(entry.cover).toBe("/fa-harmony/cover.jpg");
  });

  test("case entry leaves out role, stack and organisation it does not have", () => {
    const entry = toCaseEntry(item("klarna", { tags: ["design"] }), {
      order: 1,
    });

    expect(entry.facts).toEqual([]);
    expect(entry.meta).toEqual([]);
    expect(entry.summary).toBeUndefined();
  });

  test("a configured organisation replaces the association", () => {
    const entry = toCaseEntry(
      item("react-table-ui", {
        tags: ["react"],
        date: "2021-04-01T00:00:00.000Z",
      }),
      getCaseStudyConfig("react-table-ui")!,
      { id: "kalpik-studio", name: "KALPIK Studio" },
    );

    expect(entry.meta).toEqual(["Open source", "2021"]);
  });

  test("archive entry: one sentence, years, association, type", () => {
    const entry = toArchiveEntry(
      item("avta", {
        description: "Avta helps. \\nIt allows more.",
        duration: "February 2018 - May 2018",
        date: "2018-02-01T00:00:00.000Z",
        tags: ["branding"],
      }),
      { id: "kth", name: "KTH Royal Institute of Technology" },
    );

    expect(entry).toMatchObject({
      to: "/work/avta",
      years: "2018",
      summary: "Avta helps.",
      organisation: "KTH Royal Institute of Technology",
      type: "design",
    });
  });
});

describe("toProjectLinks", () => {
  test("labels by title, configured label, type, then host", () => {
    const links = toProjectLinks(
      [
        { url: "https://react-table-ui.js.org/", type: "homepage" },
        { url: "https://github.com/x/y", type: "github" },
        { url: "https://www.npmjs.com/package/y", type: "npm" },
        { url: "https://drive.google.com/f", title: "Download executable" },
        { url: "https://www.example.com/a", type: "other" },
        { url: "http://m.likeadish.com/", type: "hompage" as never },
      ],
      getCaseStudyConfig("react-table-ui"),
    );

    expect(links.map((l) => l.label)).toEqual([
      "Documentation",
      "GitHub",
      "npm",
      "Download executable",
      "example.com",
      "Website",
    ]);
  });

  test("files under /projects/ are served from the root; empty urls are dropped", () => {
    expect(
      toProjectLinks([
        { url: "/projects/quickbytz/qb-demo.mp4", type: "prototype" },
        { url: "", type: "github" },
      ]),
    ).toEqual([{ label: "Prototype", url: "/quickbytz/qb-demo.mp4" }]);
  });
});

describe("toStackRows", () => {
  test("derives rows from tags and skips empty ones", () => {
    expect(toStackRows(["react", "typescript", "figma", "branding"])).toEqual([
      { label: "Language", value: "TypeScript" },
      { label: "Runtime", value: "React" },
      { label: "Design", value: "Figma" },
    ]);
    expect(toStackRows(["branding"])).toEqual([]);
    expect(toStackRows()).toEqual([]);
  });

  test("configured rows replace derived ones; blanks do not", () => {
    expect(
      toStackRows(["react", "typescript"], {
        runtime: "React 16.8+",
        infra: "Vercel",
        language: "",
      }),
    ).toEqual([
      { label: "Language", value: "TypeScript" },
      { label: "Runtime", value: "React 16.8+" },
      { label: "Infrastructure", value: "Vercel" },
    ]);
  });
});

describe("extractCaseStudyToc", () => {
  const mdx = [
    "Intro text.",
    "",
    "## Context",
    "",
    "```bash",
    "# NPM",
    "npm i x",
    "```",
    "",
    "### Sub section",
    "## Role & leadership",
    "## **Approach** and [links](http://x.y)",
    "# Demoted title",
  ].join("\n");

  test("lists the h2 sections only, skips code blocks, demotes #", () => {
    expect(
      extractCaseStudyToc(mdx).map(({ id, text, level }) => ({
        id,
        text,
        level,
      })),
    ).toEqual([
      { id: "context", text: "Context", level: 2 },
      { id: "role-leadership", text: "Role & leadership", level: 2 },
      { id: "approach-and-links", text: "Approach and links", level: 2 },
      { id: "demoted-title", text: "Demoted title", level: 2 },
    ]);
  });

  test("empty content gives an empty list", () => {
    expect(extractCaseStudyToc(undefined)).toEqual([]);
    expect(extractCaseStudyToc("no headings")).toEqual([]);
  });
});

describe("splitMdxAfterHeading", () => {
  test("splits right after the heading line", () => {
    const parts = splitMdxAfterHeading(
      "## Context\n\ntext\n\n## Outcome\n\nWe did it.\n",
      "outcome",
    );

    expect(parts?.before).toBe("## Context\n\ntext\n\n## Outcome");
    expect(parts?.after).toBe("\n\nWe did it.\n");
  });

  test("ignores headings in code and returns nothing when absent", () => {
    expect(
      splitMdxAfterHeading("```md\n## Outcome\n```\n", "outcome"),
    ).toBeUndefined();
    expect(splitMdxAfterHeading("## Other\n", "outcome")).toBeUndefined();
  });
});

describe("buildCaseStudyView", () => {
  const association = {
    id: "kalpik-studio",
    name: "KALPIK Studio",
    role: "Designer & Developer",
  };
  const summary = item("react-table-ui", {
    description: "Out-of-the-box React component.",
    duration: "April 2021 - June 2021",
    date: "2021-04-01T00:00:00.000Z",
    tags: ["react", "typescript", "figma"],
  });

  test("a case study gets facts, metrics, stack and gallery after the cover", () => {
    const view = buildCaseStudyView({
      summary,
      links: [{ url: "https://github.com/x/y", type: "github" }],
      gallery: [
        { url: "/a.png", alt: "Cover", metadata: { width: 100, height: 50 } },
        { url: "/b.png", alt: "Second", metadata: { width: 640, height: 480 } },
        { url: "/c.png", alt: "" },
      ],
      association,
    });

    expect(view.variant).toBe("case-study");
    expect(view.eyebrow).toEqual(["Case study", "Open source", "2021"]);
    expect(view.lede).toBe("Out-of-the-box React component.");
    expect(view.facts).toEqual([
      { label: "Role", value: "Designer & Developer" },
      { label: "Timeline", value: "April 2021 – June 2021" },
      { label: "Context", value: "KALPIK Studio" },
    ]);
    expect(view.links).toEqual([
      { label: "GitHub", url: "https://github.com/x/y" },
    ]);
    expect(view.metrics).toEqual([
      {
        value: "~36 KB",
        label: "Production bundle, unzipped, with styles and without types",
      },
    ]);
    expect(view.stack.map((row) => row.label)).toEqual([
      "Language",
      "Runtime",
      "Built on",
      "Design",
    ]);
    expect(view.gallery).toEqual([
      { url: "/b.png", alt: "Second", width: 640, height: 480 },
      { url: "/c.png", alt: "", width: undefined, height: undefined },
    ]);
    expect(view.imageSizes).toEqual({
      "/a.png": { width: 100, height: 50 },
      "/b.png": { width: 640, height: 480 },
    });
  });

  test("any other project is the simple variant: no metrics, no stack, no team", () => {
    const view = buildCaseStudyView({
      summary: item("arcadia", {
        tags: ["javascript", "python"],
        duration: "January 2019 - March 2019",
      }),
      gallery: [],
    });

    expect(view.variant).toBe("project");
    expect(view.eyebrow).toEqual(["Project", "2019"]);
    expect(view.metrics).toEqual([]);
    expect(view.stack).toEqual([]);
    expect(view.facts).toEqual([
      { label: "Timeline", value: "January 2019 – March 2019" },
    ]);
    expect(view.gallery).toEqual([]);
  });

  test("never makes up a value: no association, no config, nothing", () => {
    const view = buildCaseStudyView({ summary: item("klarna") });

    expect(view.facts).toEqual([]);
    expect(view.links).toEqual([]);
    expect(view.metrics).toEqual([]);
    expect(view.lede).toBeUndefined();
    expect(view.eyebrow).toEqual(["Case study"]);
  });
});

describe("getNextCase", () => {
  const cases = [item("a"), item("b"), item("c")];

  test("the following case study, wrapping around", () => {
    expect(getNextCase(cases, "a")?.id).toBe("b");
    expect(getNextCase(cases, "c")?.id).toBe("a");
  });

  test("none for a single case study or a project that is not one", () => {
    expect(getNextCase([item("a")], "a")).toBeUndefined();
    expect(getNextCase(cases, "z")).toBeUndefined();
  });

  test("maps to a link with a one-line summary", () => {
    expect(
      toNextCase(item("react-table-ui", { description: "First. Second." })),
    ).toEqual({
      id: "react-table-ui",
      title: "react-table-ui",
      to: "/work/react-table-ui",
      summary: "First.",
    });
  });
});
