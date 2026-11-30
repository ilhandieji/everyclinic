import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clientIp, createRateLimiter } from "../src/lib/rate-limit";

describe("createRateLimiter", () => {
  it("blocks after the limit and reopens after the window", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    assert.equal(limiter.hit("a", 0), true);
    assert.equal(limiter.hit("a", 10), true);
    assert.equal(limiter.hit("a", 20), false);
    assert.equal(limiter.hit("b", 20), true);
    assert.equal(limiter.hit("a", 1000), true);
  });

  it("reset clears a key", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    limiter.hit("a", 0);
    assert.equal(limiter.hit("a", 1), false);
    limiter.reset("a");
    assert.equal(limiter.hit("a", 2), true);
  });
});

describe("clientIp", () => {
  it("takes the first forwarded address", () => {
    assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
    assert.equal(clientIp({ "x-real-ip": "5.6.7.8" }), "5.6.7.8");
    assert.equal(clientIp(undefined), "unknown");
  });
});
