// Étape 6 : Récupérer le nom d'utilisateur dans l'URL et accueillir l'utilisateur
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

const bienvenueEl = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const inputNouvelleTache = document.querySelector("#nouvelle-tache");
const messageEl = document.querySelector("#message");
const chargementEl = document.querySelector("#chargement");
const listeEl = document.querySelector("#liste");
const compteurEl = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll("button[data-filtre]");

// Éléments optionnels pour les bonus (créés dynamiquement s'ils ne sont pas déjà dans le HTML)
let btnSupprimerTerminees = document.querySelector("#supprimer-terminees");
const lienDeconnexion = document.querySelector("a[href='login.html'], #deconnexion, .deconnexion");

if (!username || !username.trim()) {
    window.location.href = "login.html";
} else {
    bienvenueEl.textContent = `Bienvenue, ${username.trim()} !`;
}

// Étape 7 : Tableau des tâches et état du filtre actif
let taches = [];
let filtreActuel = "toutes"; // "toutes" | "afaire" | "terminees"
let timeoutMessage = null;

// Fonction utilitaire pour afficher un message temporaire dans #message
function afficherMessage(texte, estErreur = false, dureeMs = 2000) {
    if (timeoutMessage) {
        clearTimeout(timeoutMessage);
    }

    messageEl.textContent = texte;
    messageEl.classList.toggle("erreur", estErreur);

    if (dureeMs > 0) {
        timeoutMessage = setTimeout(() => {
            messageEl.textContent = "";
            messageEl.classList.remove("erreur");
        }, dureeMs);
    }
}

// Prépare le bouton bonus "Supprimer les tâches terminées" s'il n'existe pas déjà dans le DOM
function initialiserBoutonBonus() {
    if (!btnSupprimerTerminees && compteurEl && compteurEl.parentElement) {
        btnSupprimerTerminees = document.createElement("button");
        btnSupprimerTerminees.type = "button";
        btnSupprimerTerminees.id = "supprimer-terminees";
        btnSupprimerTerminees.textContent = "Supprimer les tâches terminées";
        btnSupprimerTerminees.style.marginTop = "10px";
        compteurEl.parentElement.appendChild(btnSupprimerTerminees);
    }

    if (btnSupprimerTerminees) {
        btnSupprimerTerminees.addEventListener("click", () => {
            taches = taches.filter((tache) => !tache.terminee);
            afficherTaches();
            afficherMessage("Tâches terminées supprimées.", false, 2000);
        });
    }
}

// Étape 11 : Compter les tâches terminées avec reduce
function mettreAJourCompteur() {
    const nbTerminees = taches.reduce((total, t) => (t.terminee ? total + 1 : total), 0);
    compteurEl.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

// Étapes 8, 11 & 12 : Afficher les tâches selon le filtre actif
function afficherTaches() {
    listeEl.innerHTML = "";

    const tachesFiltrees = taches.filter((tache) => {
        if (filtreActuel === "afaire") {
            return !tache.terminee;
        }
        if (filtreActuel === "terminees") {
            return tache.terminee;
        }
        return true;
    });

    tachesFiltrees.forEach((tache) => {
        const li = document.createElement("li");
        if (tache.terminee) {
            li.classList.add("terminee");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = tache.terminee;
        // Indice étape 8 : conserver l'index réel dans le tableau principal `taches`
        checkbox.dataset.index = taches.indexOf(tache);

        const span = document.createElement("span");
        span.textContent = tache.texte;

        li.appendChild(checkbox);
        li.appendChild(span);
        listeEl.appendChild(li);
    });

    mettreAJourCompteur();
}

// Étape 7 : Charger les tâches avec fetch, async/await et try/catch/finally
async function chargerTaches() {
    try {
        const reponse = await fetch("data/taches.json");
        if (!reponse.ok) {
            throw new Error(`Erreur HTTP : ${reponse.status}`);
        }

        const donnees = await reponse.json();
        taches = Array.isArray(donnees) ? donnees : [];
        afficherTaches();
    } catch (erreur) {
        afficherMessage("Impossible de charger les tâches.", true, 0);
    } finally {
        if (chargementEl) {
            chargementEl.hidden = true;
        }
    }
}

// Étape 9 : Ajouter une tâche à la soumission du formulaire
formTache.addEventListener("submit", (e) => {
    e.preventDefault();

    const texteSaisi = inputNouvelleTache.value.trim();
    if (!texteSaisi) {
        return;
    }

    const doublon = taches.find(
        (t) => t.texte.toUpperCase() === texteSaisi.toUpperCase()
    );

    if (doublon) {
        afficherMessage("Cette tâche existe déjà.", true, 2000);
        return;
    }

    taches.push({
        texte: texteSaisi,
        terminee: false
    });

    inputNouvelleTache.value = "";
    afficherTaches();
    afficherMessage("Tâche ajoutée", false, 2000);
});

// Étape 10 : Délégation d'événement sur #liste pour cocher/décocher une tâche
listeEl.addEventListener("change", (e) => {
    if (e.target.matches("input[type='checkbox']")) {
        const index = Number(e.target.dataset.index);
        if (!Number.isNaN(index) && taches[index]) {
            taches[index].terminee = e.target.checked;
            afficherTaches();
        }
    }
});

// Étape 12 : Filtrer les tâches au clic sur les boutons de filtre
boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
        filtreActuel = bouton.dataset.filtre;

        boutonsFiltre.forEach((btn) => btn.classList.remove("actif"));
        bouton.classList.add("actif");

        afficherTaches();
    });
});

// Bonus : Déconnexion avec message "À bientôt, ..." puis redirection après 1 seconde
if (lienDeconnexion) {
    lienDeconnexion.addEventListener("click", (e) => {
        e.preventDefault();
        const nomAffiche = username ? username.trim() : "";
        afficherMessage(`À bientôt, ${nomAffiche} !`, false, 0);

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);
    });
}

// Initialisation
initialiserBoutonBonus();
chargerTaches();
