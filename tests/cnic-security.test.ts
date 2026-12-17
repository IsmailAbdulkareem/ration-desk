import { describe, expect, it } from "vitest";
import { maskCnic } from "../lib/ration-desk";

describe("CNIC privacy", () => {
  it("masks the middle digits of a valid CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("never reveals digits for a malformed CNIC", () => {
    expect(maskCnic("4210112345671")).toBe("*****-*******-*");
  });

  it("returns a fully masked placeholder for blank input", () => {
    expect(maskCnic("")).toBe("*****-*******-*");
  });
});
