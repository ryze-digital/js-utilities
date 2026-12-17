/**
 * Sammelt schnell hintereinander getippte Zeichen, damit Listboxen, Menüs oder Trees zum Eintrag springen können,
 * der mit dem getippten Präfix beginnt. Wird dasselbe Zeichen wiederholt getippt, wird das separat gemeldet,
 * damit durch alle Einträge mit diesem Anfangsbuchstaben gewechselt werden kann.
 * @example
 * const typeAhead = new utils.TypeAhead();
 *
 * listbox.addEventListener('keydown', (event) => {
 *     const { prefix, isRepeatedCharacter } = typeAhead.push(event.key);
 *     // ...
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
     * @param {object} [options]
     * @param {number} [options.timeout] - Millisekunden ohne Tastendruck, nach denen der Präfix verworfen wird.
     */
    constructor({ timeout = 1000 } = {}) {
        this.#timeout = timeout;
    }

    /**
     * Gibt an, ob gerade gesucht wird. Solange das der Fall ist, sollte z. B. ein Leerzeichen als Teil des Präfix
     * übergeben werden, statt eine Option auszuwählen.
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

    reset() {
        clearTimeout(this.#timer);
        this.#buffer = "";
    }
}
