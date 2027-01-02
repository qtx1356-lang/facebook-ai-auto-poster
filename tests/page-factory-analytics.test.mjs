import test from "node:test";
import assert from "node:assert/strict";
import { latestMetricValue, numericMetric, summarizePageFactoryAnalytics } from "../src/page-factory-analytics.ts";

test("parses only finite numeric metric values", () => {
  assert.equal(numericMetric("12"), 12);
  assert.equal(numericMetric("not-a-number"), null);
  assert.equal(numericMetric(Infinity), null);
});

test("reads the latest value from a Page Insights metric series", () => {
  assert.equal(latestMetricValue({data:[{values:[{value:3},{value:"9"}]}]}), 9);
  assert.equal(latestMetricValue({ok:false,error:"permission"}), null);
});

test("ranks posts by real interaction totals and keeps schedule suggestions advisory", () => {
  const summary = summarizePageFactoryAnalytics({
    pageMetrics: {page_views_total:{ok:true,data:[{values:[{value:5},{value:11}]}]}},
    posts: [
      {id:"a",created_time:"2027-01-01T09:00:00Z",reactions:2,comments:1,shares:0},
      {id:"b",created_time:"2027-01-02T09:15:00Z",reactions:4,comments:2,shares:1},
      {id:"c",created_time:"2027-01-01T13:00:00Z",reactions:1,comments:0,shares:0}
    ]
  });
  assert.equal(summary.page_metrics.page_views_total, 11);
  assert.equal(summary.top_posts[0].id, "b");
  assert.equal(summary.best_observed_posting_hour.hour_utc, 9);
  assert.match(summary.recommendations.join(" "), /keep the existing schedule unchanged/);
});

test("does not infer a best hour from a single post", () => {
  const summary = summarizePageFactoryAnalytics({posts:[{id:"a",created_time:"2027-01-01T09:00:00Z",reactions:10}]});
  assert.equal(summary.best_observed_posting_hour, null);
});
