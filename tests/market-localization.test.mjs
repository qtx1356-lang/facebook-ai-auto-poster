import test from "node:test";
import assert from "node:assert/strict";
import { addMarketHashtags } from "../src/market-localization.ts";

test("adds the assigned Tier-1 country hashtag and preserves one relevant topic hashtag", () => {
  assert.equal(
    addMarketHashtags("A useful point about clean energy. #CleanEnergy #TrendingNow", "US"),
    "A useful point about clean energy. #CleanEnergy #USA"
  );
});

test("adds localized Tier-1 and Tier-2 market hashtags", () => {
  assert.equal(addMarketHashtags("A useful post.", "GB"), "A useful post. #UK");
  assert.equal(addMarketHashtags("Ein hilfreicher Beitrag.", "DE"), "Ein hilfreicher Beitrag. #Deutschland");
  assert.equal(addMarketHashtags("Un conseil utile.", "FR"), "Un conseil utile. #France");
  assert.equal(addMarketHashtags("役立つ情報です。", "JP"), "役立つ情報です。 #日本");
});

test("removes excessive hashtags and generic tags, leaving only market tag", () => {
  assert.equal(
    addMarketHashtags("Useful context. #viral #fyp #trendingnow", "CA"),
    "Useful context. #Canada"
  );
});

test("rejects unsupported market codes", () => {
  assert.throws(() => addMarketHashtags("Useful context.", "IN"), /Unsupported TrendSpark target market/);
});
