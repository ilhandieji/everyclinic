import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readStreamWithin } from "../src/lib/limited-body";

function streamOf(...chunks: number[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (const size of chunks) {
        controller.enqueue(new Uint8Array(size).fill(1));
      }
      controller.close();
    },
  });
}

describe("readStreamWithin", () => {
  it("returns the joined body under the limit", async () => {
    const body = await readStreamWithin(streamOf(3, 4), 10);
    assert.equal(body?.byteLength, 7);
  });

  it("stops once the limit is passed", async () => {
    assert.equal(await readStreamWithin(streamOf(6, 6), 10), null);
  });

  it("treats a missing body as empty", async () => {
    assert.equal((await readStreamWithin(null, 10))?.byteLength, 0);
  });
});
