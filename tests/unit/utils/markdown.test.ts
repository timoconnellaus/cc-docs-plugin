import { describe, test, expect } from "bun:test";
import { extractRelativeLinks } from "@/utils/markdown";

describe("extractRelativeLinks", () => {
  test("finds relative links starting with ./", () => {
    const content = "See [components](./components.md) for details";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(1);
    expect(links[0].path).toBe("./components.md");
    expect(links[0].line).toBe(1);
  });

  test("finds relative links starting with ../", () => {
    const content = "See [parent](../index.md) for details";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(1);
    expect(links[0].path).toBe("../index.md");
  });

  test("finds relative links without ./ prefix", () => {
    const content = "See [other](other.md) for details";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(1);
    expect(links[0].path).toBe("other.md");
  });

  test("ignores absolute URLs", () => {
    const content = `
[Google](https://google.com)
[HTTP](http://example.com)
[Mail](mailto:test@example.com)
`;

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(0);
  });

  test("ignores anchor-only links", () => {
    const content = "See [section](#section) below";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(0);
  });

  test("ignores absolute paths", () => {
    const content = "See [root](/docs/index.md)";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(0);
  });

  test("strips anchors from relative links", () => {
    const content = "See [section](./doc.md#section)";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(1);
    expect(links[0].path).toBe("./doc.md");
  });

  test("finds multiple links", () => {
    const content = `
# Index

- [First](./first.md)
- [Second](./second.md)
- [External](https://example.com)
- [Third](../third.md)
`;

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(3);
    expect(links.map((l) => l.path)).toEqual([
      "./first.md",
      "./second.md",
      "../third.md",
    ]);
  });

  test("reports correct line numbers", () => {
    const content = `# Title

First paragraph with [link1](./one.md).

Second paragraph.

Third paragraph with [link2](./two.md).`;

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(2);
    expect(links[0].line).toBe(3);
    expect(links[1].line).toBe(7);
  });

  test("finds multiple links on same line", () => {
    const content = "See [a](./a.md) and [b](./b.md) for more";

    const links = extractRelativeLinks(content);

    expect(links).toHaveLength(2);
    expect(links[0].path).toBe("./a.md");
    expect(links[1].path).toBe("./b.md");
    expect(links[0].line).toBe(1);
    expect(links[1].line).toBe(1);
  });

  test("handles empty content", () => {
    const links = extractRelativeLinks("");

    expect(links).toHaveLength(0);
  });
});
