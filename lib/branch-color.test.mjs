import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { branchCategory, branchColor } from "./branch-color.ts";

describe("branchColor", () => {
  it("maps mainline prefixes to mauve", () => {
    for (const name of ["main", "master", "develop", "dev", "release/1.2", "rc", "trunk", "prod", "Main", "MASTER"]) {
      assert.equal(branchColor(name), "#ca9ee6", name);
    }
  });

  it("matches hotfix before fix", () => {
    assert.equal(branchColor("hotfix/login-crash"), "#b53d5d");
    assert.equal(branchColor("urgent/regression"), "#b53d5d");
    assert.equal(branchColor("emergency/patch"), "#b53d5d");
  });

  it("maps fix prefixes to red", () => {
    assert.equal(branchColor("fix/session-tree"), "#e78284");
    assert.equal(branchColor("bugfix/foo"), "#e78284");
    assert.equal(branchColor("patch/bar"), "#e78284");
    assert.equal(branchColor("quickfix/baz"), "#e78284");
  });

  it("maps feature prefixes to green", () => {
    assert.equal(branchColor("feat/models-config"), "#a6d189");
    assert.equal(branchColor("feature/x"), "#a6d189");
    assert.equal(branchColor("enhancement/y"), "#a6d189");
    assert.equal(branchColor("enh/z"), "#a6d189");
  });

  it("maps refactor/perf prefixes to blue", () => {
    assert.equal(branchColor("refactor/component-layout"), "#8caaee");
    assert.equal(branchColor("perf/sse"), "#8caaee");
    assert.equal(branchColor("cleanup/lint"), "#8caaee");
    assert.equal(branchColor("style/imports"), "#8caaee");
    assert.equal(branchColor("optimize/build"), "#8caaee");
  });

  it("maps docs/test prefixes to teal", () => {
    assert.equal(branchColor("docs/getting-started"), "#81c8be");
    assert.equal(branchColor("test/unit"), "#81c8be");
    assert.equal(branchColor("tests/e2e"), "#81c8be");
    assert.equal(branchColor("a11y/contrast"), "#81c8be");
  });

  it("maps chore/build prefixes to yellow", () => {
    assert.equal(branchColor("chore/deps"), "#e5c890");
    assert.equal(branchColor("build/next"), "#e5c890");
    assert.equal(branchColor("ci/cd"), "#e5c890");
    assert.equal(branchColor("deps/upgrade"), "#e5c890");
    assert.equal(branchColor("i18n/zh"), "#e5c890");
  });

  it("falls back to gray for everything else", () => {
    for (const name of ["v1.2.3", "design/sidebar-ia", "random", "", "no-slash"]) {
      assert.equal(branchColor(name), "#a5adce", name);
    }
  });
});

describe("branchCategory", () => {
  it("returns a key + label pair", () => {
    assert.deepEqual(branchCategory("feat/x"), { key: "feat", label: "feature" });
    assert.deepEqual(branchCategory("other/thing"), { key: "other", label: "other" });
  });

  it("only uses the segment before the first slash", () => {
    assert.equal(branchCategory("feature/sub/thing").key, "feat");
  });

  it("is case-insensitive", () => {
    assert.equal(branchCategory("HOTFIX/x").key, "hotfix");
    assert.equal(branchCategory("Doc/x").key, "docs");
  });
});
