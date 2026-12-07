// Étape 1 : Sélection des éléments du DOM et constante de test
const formulaire = document.querySelector("#formulaire");
const champUsername = document.querySelector("#username");
const champPassword = document.querySelector("#password");
const erreurPassword = document.querySelector("#erreur-password");
const bouton = document.querySelector("#bouton");
const message = document.querySelector("#message");

const MOT_DE_PASSE = "javascript2026";

// Fonction fléchée vérifiant si le mot de passe contient au moins 8 caractères
const longueurValide = (password) => password.length >= 8;

// Bonus : fonction utilitaire attendre(ms) basée sur Promise et setTimeout
const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Étape 2 : Validation du mot de passe en direct lors de la saisie
champPassword.addEventListener("input", () => {
    const valeur = champPassword.value;
    if (!longueurValide(valeur)) {
        erreurPassword.textContent = "Le mot de passe doit contenir au moins 8 caractères.";
    } else {
        erreurPassword.textContent = "";
    }
});

// Étape 3 : Vérification de la saisie avec throw new Error()
function verifierSaisie(username, password) {
    const nomNettoye = username.trim();
    if (!nomNettoye || !password) {
        throw new Error("Veuillez remplir le nom d'utilisateur et le mot de passe.");
    }
    if (!longueurValide(password)) {
        throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
    }
}

// Étape 4 + Bonus : Simuler le serveur avec une Promise et attendre(1500)
async function verifierConnexion(username, password) {
    await attendre(1500);

    return new Promise((resolve, reject) => {
        if (password === MOT_DE_PASSE) {
            resolve({ utilisateur: username.trim() });
        } else {
            reject(new Error("Nom d'utilisateur ou mot de passe incorrect."));
        }
    });
}

// Étape 5 : Soumission du formulaire avec async / await et try / catch / finally
formulaire.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = champUsername.value.trim();
    const password = champPassword.value;

    // Réinitialisation du message d'erreur précédent
    message.textContent = "";
    message.classList.remove("erreur");

    try {
        verifierSaisie(username, password);

        bouton.disabled = true;
        bouton.textContent = "Connexion...";

        await verifierConnexion(username, password);

        // Redirection vers todo.html avec le paramètre username encodé dans l'URL
        window.location.href = `todo.html?username=${encodeURIComponent(username)}`;
    } catch (erreur) {
        message.textContent = erreur.message;
        message.classList.add("erreur");
    } finally {
        bouton.disabled = false;
        bouton.textContent = "Se connecter";
    }
});