import { getRandomSuccessMessage, funnyMessages } from '../../utils/getRandomSuccessMessage.js';

describe('La fonction getRandomSuccessMessage', () => {
    test("Doit retourner un message aléatoire parmi la liste des messages possibles", () => {
        // {
        //     "La phrase aléatoire": true,
        //     "La 2eme phrase aléatoire": true
        //     "etc...": true
        // }
        const alreadySeenMessages = {};

        // Vu que la fonction retourne un message aléatoire, tester qu'une fois c'est un peu léger... On va boucler pour tester plusieurs fois.
        for (let index = 0; index < 100; index++) {
            const result = getRandomSuccessMessage();

            expect(typeof result).toBe('string');    // On vérifie qu'on a bien reçu une phrase
            expect(funnyMessages).toContain(result); // On vérifie que la phrase est bien dans la liste des phrases possibles

            alreadySeenMessages[result] = true;
        }

        expect(Object.keys(alreadySeenMessages).length).toBeGreaterThan(1); // On s'assure qu'on a eu au moins 2 messages différents sur les 100 essais.
    });
});
