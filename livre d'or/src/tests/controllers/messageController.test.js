import { handleForm } from '../../controllers/messageController.js';
import { Message } from '../../models/Message.js';
import sequelize from '../../config/database.js';

// Jest propose des outils pour pousser un peu plus les tests. Ici, ce qu'on récupère permettra de mocker des données (fake données)
import { jest } from "@jest/globals";

describe("La fonction handleForm du messageController", () => {
    test("Devrait ajouter avec succès à la base de données", async () => {
        // Avant tout, on crée une BDD de test vierge (attention, ce test ne doit JAMAIS être exécuté en prod)
        await sequelize.sync({ force: true });

        // La fonction à tester a besoin de 2 paramètres spéciaux : req et res de Express.
        // Pas facile à créer ce truc en vrai...

        // Le req de Express est un objet avec moultes données...
        // On ne peut évidemment pas tout recréer ici, mais on peut simuler le strict nécessaire pour notre test
        // => c-a-d ce que la méthode handleForm du controller utilise réellement : après avoir regardé le code de la méthode,
        //    on voit qu'elle utilise req.body (directement) et req.session (par la biais de la fonction addFlashMessage).
        const req = {
            body: {
                name: "Doe",
                firstname: "John",
                email: "johndoe@gmail.com",
                content: "Merci à O'clock pour cette formation !"
            },          // On simule les données du formulaire, normalement envoyées dans req.body
            session: {} // on laisse vide car c'est utilisé uniquement pour du remplissage
        };

        // Le res de Express est aussi un objet avec moultes données...
        // Encore une fois, on ne peut pas tout recréer ici, mais on peut simuler le strict nécessaire pour notre test
        // => c-a-d ce que la méthode handleForm du controller utilise réellement :
        const res = {
            status: jest.fn().mockReturnThis(), // Fake fonction qui retourne l'objet en cours (res) => permet d'enchainer les appels : res.status(201).redirect(...)
            redirect: jest.fn()                 // Fake fonction
        };

        // OUF, on a réussi à simuler les 2 paramètres req et res !
        // Ouais ça pique, mais on a pas le choix, sinon le tests planterait dans tous les sens...
        // Maintenant, on peut appeler la fonction à tester
        await handleForm(req, res);

        // Maintenant que la fonction du controller a été appelée, il est temps de faire nos vérifications

        // On s'attend à ce que la fonction res.status ait été appelée avec le code 201 (Created)
        expect(res.status).toHaveBeenCalledWith(201);

        // On s'attend à ce que la fonction res.redirect ait été appelée avec la route "/"
        expect(res.redirect).toHaveBeenCalledWith("/");

        // On s'attend à ce que req.session.flash existe
        expect(req.session.flash).toBeDefined();

        // On s'attend à retrouver dans la BDD, la ligne correspondante aux données du req.body
        const message = await Message.findOne({ where: {
            name: "Doe",
            firstname: "John",
            email: "johndoe@gmail.com",
            content: "Merci à O'clock pour cette formation !"
        }});
        expect(message).not.toBeNull();

        // On ferme la connexion à la BDD pour que le terminal ne reste pas bloqué plusieurs secondes pour rien
        await sequelize.close();
    });
});
