import { jest } from "@jest/globals";
import { TypeAhead } from "../../src/TypeAhead.js";

describe("TypeAhead", () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("collects characters typed in rapid succession into a lowercase prefix", () => {
        const typeAhead = new TypeAhead();

        expect(typeAhead.push("B")).toEqual({ prefix: "b", isRepeatedCharacter: false });
        expect(typeAhead.push("l")).toEqual({ prefix: "bl", isRepeatedCharacter: false });
        expect(typeAhead.push("u")).toEqual({ prefix: "blu", isRepeatedCharacter: false });
    });

    it("reports a repeated character as single character prefix", () => {
        const typeAhead = new TypeAhead();

        typeAhead.push("b");

        expect(typeAhead.push("b")).toEqual({ prefix: "b", isRepeatedCharacter: true });
        expect(typeAhead.push("b")).toEqual({ prefix: "b", isRepeatedCharacter: true });
        expect(typeAhead.push("l")).toEqual({ prefix: "bbbl", isRepeatedCharacter: false });
    });

    it("treats characters outside the basic multilingual plane as single characters", () => {
        const typeAhead = new TypeAhead();

        expect(typeAhead.push("😀")).toEqual({ prefix: "😀", isRepeatedCharacter: false });
        expect(typeAhead.push("😀")).toEqual({ prefix: "😀", isRepeatedCharacter: true });
    });

    it("forgets the prefix after the timeout", () => {
        const typeAhead = new TypeAhead(300);

        typeAhead.push("b");
        jest.advanceTimersByTime(299);
        expect(typeAhead.push("l").prefix).toBe("bl");

        jest.advanceTimersByTime(300);
        expect(typeAhead.push("c").prefix).toBe("c");
    });

    it("can be reset manually", () => {
        const typeAhead = new TypeAhead();

        typeAhead.push("b");
        typeAhead.reset();

        expect(typeAhead.push("c").prefix).toBe("c");
    });
});
