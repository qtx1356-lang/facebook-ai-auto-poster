import test from "node:test";
import assert from "node:assert/strict";
import { parsePageFactorySources, selectPageFactorySources, validateGeneratedPageFactoryPost } from "../src/page-factory-content.ts";

const now = new Date("2027-01-02T12:00:00.000Z");
const rss = (items) => "<rss><channel>" + items.map(x => "<item><title><![CDATA[" + x.title + "]]></title><link>" + x.url + "</link><source" + (x.publisher ? " url=\"" + x.publisher + "\"" : "") + ">" + (x.source || "Example") + "</source><pubDate>" + (x.date || "Sat, 02 Jan 2027 10:00:00 GMT") + "</pubDate></item>").join("") + "</channel></rss>";

test("parses only recent safe HTTPS research sources and removes duplicate titles", () => {
  const sources = parsePageFactorySources(rss([
    {title:"A practical guide to home gardening",url:"https://example.com/a"},
    {title:"A practical guide to home gardening",url:"https://duplicate.com/a"},
    {title:"Wildfire evacuation latest",url:"https://example.com/b"},
    {title:"Old gardening study",url:"https://example.com/c",date:"Sat, 01 Jan 2022 10:00:00 GMT"},
    {title:"Unsafe scheme",url:"http://example.com/d"}
  ]), now);
  assert.equal(sources.length, 1);
  assert.equal(sources[0].title, "A practical guide to home gardening");
});

test("selects sources across distinct domains and excludes recent titles", () => {
  const sources = parsePageFactorySources(rss([
    {title:"Recent story",url:"https://a.example/1"},
    {title:"Second story",url:"https://a.example/2"},
    {title:"Third story",url:"https://b.example/3"}
  ]), now);
  const chosen = selectPageFactorySources(sources, ["Recent story"], 3);
  assert.equal(chosen.length, 2);
  assert.deepEqual(chosen.map(item => new URL(item.url).hostname), ["a.example", "b.example"]);
});


test("uses publisher domains when Google News links share a redirect host", () => {
  const sources = parsePageFactorySources(rss([
    {title:"Publisher one story",url:"https://news.google.com/rss/articles/one",publisher:"https://one.example"},
    {title:"Publisher two story",url:"https://news.google.com/rss/articles/two",publisher:"https://two.example"}
  ]), now);
  assert.equal(selectPageFactorySources(sources).length, 2);
});

test("validates structured post fields and rejects risky claims", () => {
  const good = {caption:"A useful niche-specific explanation with practical context, a simple example, and a question inviting genuine discussion from readers who want to learn more about this subject.",image_headline:"A Better Way To Understand Gardening",image_takeaway:"Start with soil health before choosing plants",image_prompt:"An original editorial illustration showing healthy soil, seedlings and a gardener in a calm garden."};
  assert.equal(validateGeneratedPageFactoryPost(good).headline, good.image_headline);
  assert.throws(() => validateGeneratedPageFactoryPost({...good,caption:"Guaranteed profit from this method!"}), /140–600/);
  assert.throws(() => validateGeneratedPageFactoryPost({...good,caption:good.caption+" Guaranteed profit"}), /high-risk claim/);
});
