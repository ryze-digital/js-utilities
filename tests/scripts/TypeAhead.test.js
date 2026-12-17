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

    describe("findMatch", () => {
        const cities = ["Berlin", "Bonn", "Bremen", "Köln", "New York", "Newcastle"];
        const getText = (city) => {
            return city;
        };

        it("returns -1 without a search in progress", () => {
            expect(new TypeAhead().findMatch(cities, getText)).toBe(-1);
        });

        it("returns -1 if nothing matches", () => {
            const typeAhead = new TypeAhead();

            typeAhead.push("x");

            expect(typeAhead.findMatch(cities, getText)).toBe(-1);
            expect(typeAhead.findMatch([], getText)).toBe(-1);
        });

        it("starts after the active item for a single character", () => {
            const typeAhead = new TypeAhead();

            typeAhead.push("b");

            expect(typeAhead.findMatch(cities, getText)).toBe(0);
            expect(typeAhead.findMatch(cities, getText, 1)).toBe(2);
        });

        it("cycles through items with the same first character and wraps around", () => {
            const typeAhead = new TypeAhead();
            let index = -1;

            ["b", "b", "b", "b"].forEach((character, step) => {
                typeAhead.push(character);
                index = typeAhead.findMatch(cities, getText, index);

                expect(index).toBe([0, 1, 2, 0][step]);
            });
        });

        it("keeps the active item while it still matches a longer prefix", () => {
            const typeAhead = new TypeAhead();

            typeAhead.push("b");
            typeAhead.push("o");

            expect(typeAhead.findMatch(cities, getText, 1)).toBe(1);
            expect(typeAhead.findMatch(cities, getText, 2)).toBe(1);
        });

        it("matches prefixes containing spaces", () => {
            const typeAhead = new TypeAhead();

            [..."new y"].forEach((character) => {
                typeAhead.push(character);
            });

            expect(typeAhead.findMatch(cities, getText)).toBe(4);
        });

        it("ignores case, accents and leading whitespace", () => {
            const typeAhead = new TypeAhead({ locale: "de" });

            typeAhead.push("K");
            typeAhead.push("o");

            expect(typeAhead.findMatch(cities, getText)).toBe(3);
            expect(typeAhead.findMatch(["  Ébène"], getText)).toBe(-1);

            typeAhead.reset();
            typeAhead.push("e");
            typeAhead.push("b");

            expect(typeAhead.findMatch(["  Ébène"], getText)).toBe(0);
        });

        it("treats characters as distinct where the locale does", () => {
            const typeAhead = new TypeAhead({ locale: "sv" });

            typeAhead.push("a");

            expect(typeAhead.findMatch(["Ärla", "Apa"], getText)).toBe(1);
        });
    });
});
