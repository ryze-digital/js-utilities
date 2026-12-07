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
     * @param {number} [timeout]
     */
    constructor(timeout = 500) {
        this.#timeout = timeout;
    }

    /**
     * @param {string} character
     * @returns {{prefix: string, isRepeatedCharacter: boolean}}
     */
    push(character) {
        clearTimeout(this.#timer);

        this.#buffer += character.toLowerCase();
        this.#timer = setTimeout(this.reset, this.#timeout);

        const isRepeatedCharacter =
            this.#buffer.length > 1 &&
            this.#buffer.split("").every((char) => {
                return char === this.#buffer[0];
            });

        return {
            prefix: isRepeatedCharacter ? this.#buffer[0] : this.#buffer,
            isRepeatedCharacter,
        };
    }

    reset = () => {
        clearTimeout(this.#timer);
        this.#buffer = "";
    };
}
