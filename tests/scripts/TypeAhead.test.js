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
        const typeAhead = new TypeAhead({ timeout: 300 });

        typeAhead.push("b");
        jest.advanceTimersByTime(299);
        expect(typeAhead.push("l").prefix).toBe("bl");

        jest.advanceTimersByTime(300);
        expect(typeAhead.push("c").prefix).toBe("c");
    });

    it("forgets the prefix after one second by default", () => {
        const typeAhead = new TypeAhead();

        typeAhead.push("b");
        jest.advanceTimersByTime(999);
        expect(typeAhead.push("l").prefix).toBe("bl");

        jest.advanceTimersByTime(1000);
        expect(typeAhead.push("c").prefix).toBe("c");
    });

    it("reports whether a search is in progress", () => {
        const typeAhead = new TypeAhead({ timeout: 300 });

        expect(typeAhead.isActive).toBe(false);

        typeAhead.push("n");
        expect(typeAhead.isActive).toBe(true);

        jest.advanceTimersByTime(300);
        expect(typeAhead.isActive).toBe(false);

        typeAhead.push("n");
        typeAhead.reset();
        expect(typeAhead.isActive).toBe(false);
    });

    it("keeps spaces pushed during a search as part of the prefix", () => {
        const typeAhead = new TypeAhead();

        typeAhead.push("n");
        typeAhead.push("e");
        typeAhead.push("w");

        expect(typeAhead.push(" ").prefix).toBe("new ");
        expect(typeAhead.push("Y").prefix).toBe("new y");
    });

    it("can be reset manually", () => {
        const typeAhead = new TypeAhead();

        typeAhead.push("b");
        typeAhead.reset();

        expect(typeAhead.push("c").prefix).toBe("c");
    });
});
