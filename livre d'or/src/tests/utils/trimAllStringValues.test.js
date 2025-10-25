import { trimAllStringValues } from '../../utils/trimAllStringValues.js';

const validTestCases = [
    // Cas avec l'email à modifier.
    {
        param: {
            name: "Doe",
            firstname: "John",
            email: "     john@oclock.io",
        },
        expected: {
            name: "Doe",
            firstname: "John",
            email: "john@oclock.io",
        }
    },
    // Cas avec le prénom à modifier.
    {
        param: {
            name: "Doe",
            firstname: "   John   ",
            email: "john@oclock.io",
        },
        expected: {
            name: "Doe",
            firstname: "John",
            email: "john@oclock.io",
        }
    },
    // Cas avec d'autres valeurs que des strings
    {
        param: {
            name: "     Doe",
            firstname: "   John   ",
            email: "john@oclock.io    ",
            age: 30,
            score: 98.5,
            isAdmin: false,
            hobbies: ["foot", "cinema", "jeux vidéo"],
        },
        expected: {
            name: "Doe",
            firstname: "John",
            email: "john@oclock.io",
            age: 30,
            score: 98.5,
            isAdmin: false,
            hobbies: ["foot", "cinema", "jeux vidéo"],
        }
    },
];

const invalidTestCases = [null, undefined, 42, "string", true];

describe("La fonction trimAllStringValues", () => {
    test("Toutes les strings doivent être trimées", () => {
        for (const validTestCase of validTestCases) {
            const result = trimAllStringValues(validTestCase.param);
            expect(result).toEqual(validTestCase.expected);
        }
    });

    test("Quand le paramètre n'est pas un objet, doit lever une exception", () => {
        for (const invalidTestCase of invalidTestCases) {
            expect(() => trimAllStringValues(invalidTestCase)).toThrow();
        }
    });
});
