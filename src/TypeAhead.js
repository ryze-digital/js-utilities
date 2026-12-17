/**
 * Sammelt schnell hintereinander getippte Zeichen, damit Listboxen, Menüs oder Trees zum Eintrag springen können,
 * der mit dem getippten Präfix beginnt. Wird dasselbe Zeichen wiederholt getippt, wird das separat gemeldet,
 * damit durch alle Einträge mit diesem Anfangsbuchstaben gewechselt werden kann.
 * @example
 * const typeAhead = new utils.TypeAhead();
 *
 * listbox.addEventListener('keydown', (event) => {
 *     typeAhead.push(event.key);
 *
 *     const index = typeAhead.findMatch(options, (option) => option.textContent, options.indexOf(activeOption));
 *
 *     if (index !== -1) {
 *         activate(options[index]);
 *     }
 * });
 */
export class TypeAhead {
    /**
     * @type {string}
     */
    #buffer = "";

    /**
     * @type {number|null}
     */
    #timer = null;

    /**
     * @type {number}
     */
    #timeout;

    /**
     * @type {Intl.Collator}
     */
    #collator;

    /**
     * @param {object} [options]
     * @param {number} [options.timeout]
     * @param {string|string[]} [options.locale]
     */
    constructor({ timeout = 1000, locale } = {}) {
        this.#timeout = timeout;
        this.#collator = new Intl.Collator(locale, { sensitivity: "base" });
    }

    /**
     * @returns {boolean}
     */
    get isActive() {
        return this.#buffer !== "";
    }

    /**
     * @param {string} character
     * @returns {{prefix: string, isRepeatedCharacter: boolean}}
     */
    push(character) {
        clearTimeout(this.#timer);

        this.#buffer += character.toLowerCase();
        this.#timer = setTimeout(() => {
            this.reset();
        }, this.#timeout);

        return this.#getSearch();
    }

    /**
     * @template T
     * @param {T[]} items
     * @param {function(T): string} getText
     * @param {number} [activeIndex]
     * @returns {number}
     */
    findMatch(items, getText, activeIndex = -1) {
        if (this.isActive === false || items.length === 0) {
            return -1;
        }

        const { prefix } = this.#getSearch();
        const prefixLength = [...prefix].length;
        const startIndex = prefixLength === 1 ? activeIndex + 1 : Math.max(activeIndex, 0);

        for (let offset = 0; offset < items.length; offset += 1) {
            const index = (startIndex + offset) % items.length;

            if (this.#startsWith(getText(items[index]), prefix, prefixLength)) {
                return index;
            }
        }

        return -1;
    }

    /**
     * @returns {{prefix: string, isRepeatedCharacter: boolean}}
     */
    #getSearch() {
        const characters = [...this.#buffer];
        const isRepeatedCharacter =
            characters.length > 1 &&
            characters.every((char) => {
                return char === characters[0];
            });

        return {
            prefix: isRepeatedCharacter ? characters[0] : this.#buffer,
            isRepeatedCharacter,
        };
    }

    /**
     * @param {string} text
     * @param {string} prefix
     * @param {number} prefixLength
     * @returns {boolean}
     */
    #startsWith(text, prefix, prefixLength) {
        const start = [...text.trimStart()].slice(0, prefixLength).join("");

        return this.#collator.compare(start, prefix) === 0;
    }

    reset() {
        clearTimeout(this.#timer);
        this.#buffer = "";
    }
}
