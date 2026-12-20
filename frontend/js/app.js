const API_URL = 'http://127.0.0.1:8000/api/livres';
const ENTETES = {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
};

const formulaire = document.getElementById('livre-form');
const champId = document.getElementById('livre-id');
const champTitre = document.getElementById('titre');
const champAuteur = document.getElementById('auteur');
const champPrix = document.getElementById('prix');
const champQuantite = document.getElementById('quantite');
const titreFormulaire = document.getElementById('titre-formulaire');
const boutonValider = document.getElementById('btn-valider');
const boutonAnnuler = document.getElementById('btn-annuler');
const zoneMessage = document.getElementById('message');
const corpsTableau = document.getElementById('corps-tableau');

function afficherMessage(type, texte, details = []) {
    zoneMessage.innerHTML = '';

    const alerte = document.createElement('div');
    alerte.className = `alert alert-${type} alert-dismissible fade show`;
    alerte.setAttribute('role', 'alert');

    const contenu = document.createElement('div');
    contenu.textContent = texte;
    alerte.appendChild(contenu);

    if (details.length > 0) {
        const liste = document.createElement('ul');
        liste.className = 'mb-0 mt-2';
        details.forEach((detail) => {
            const item = document.createElement('li');
            item.textContent = detail;
            liste.appendChild(item);
        });
        alerte.appendChild(liste);
    }

    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.className = 'btn-close';
    fermer.setAttribute('data-bs-dismiss', 'alert');
    alerte.appendChild(fermer);

    zoneMessage.appendChild(alerte);
}

function creerBouton(texte, classe, action) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = `btn btn-sm ${classe} me-1`;
    bouton.textContent = texte;
    bouton.addEventListener('click', action);
    return bouton;
}

function afficherLivres(livres) {
    corpsTableau.innerHTML = '';

    if (livres.length === 0) {
        const ligne = document.createElement('tr');
        const cellule = document.createElement('td');
        cellule.colSpan = 6;
        cellule.className = 'text-center text-muted';
        cellule.textContent = 'Aucun livre dans le catalogue.';
        ligne.appendChild(cellule);
        corpsTableau.appendChild(ligne);
        return;
    }

    livres.forEach((livre) => {
        const ligne = document.createElement('tr');

        const valeurs = [
            livre.id,
            livre.titre,
            livre.auteur,
            Number(livre.prix).toFixed(2) + ' DH',
            livre.quantite
        ];
        valeurs.forEach((valeur) => {
            const cellule = document.createElement('td');
            cellule.textContent = valeur;
            ligne.appendChild(cellule);
        });

        const actions = document.createElement('td');
        actions.appendChild(
            creerBouton('Modifier', 'btn-warning', () => preparerModification(livre))
        );
        actions.appendChild(
            creerBouton('Supprimer', 'btn-danger', () => supprimerLivre(livre))
        );
        ligne.appendChild(actions);

        corpsTableau.appendChild(ligne);
    });
}

async function chargerLivres() {
    try {
        const reponse = await fetch(API_URL, { headers: { 'Accept': 'application/json' } });
        if (!reponse.ok) {
            throw new Error('Statut ' + reponse.status);
        }
        const resultat = await reponse.json();
        afficherLivres(resultat.data);
    } catch (erreur) {
        afficherMessage('danger', "Impossible de charger le catalogue. Verifiez que l'API est lancee.");
    }
}

function reinitialiserFormulaire() {
    formulaire.reset();
    champId.value = '';
    titreFormulaire.textContent = 'Ajouter un livre';
    boutonValider.textContent = 'Ajouter';
    boutonAnnuler.classList.add('d-none');
}

function preparerModification(livre) {
    champId.value = livre.id;
    champTitre.value = livre.titre;
    champAuteur.value = livre.auteur;
    champPrix.value = livre.prix;
    champQuantite.value = livre.quantite;
    titreFormulaire.textContent = 'Modifier le livre n° ' + livre.id;
    boutonValider.textContent = 'Enregistrer les modifications';
    boutonAnnuler.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function lireValeurNumerique(champ) {
    return champ.value === '' ? null : Number(champ.value);
}

async function envoyerFormulaire(evenement) {
    evenement.preventDefault();

    const id = champId.value;
    const modification = id !== '';
    const url = modification ? `${API_URL}/${id}` : API_URL;
    const methode = modification ? 'PUT' : 'POST';

    const donnees = {
        titre: champTitre.value.trim(),
        auteur: champAuteur.value.trim(),
        prix: lireValeurNumerique(champPrix),
        quantite: lireValeurNumerique(champQuantite)
    };

    try {
        const reponse = await fetch(url, {
            method: methode,
            headers: ENTETES,
            body: JSON.stringify(donnees)
        });

        if (reponse.ok) {
            afficherMessage(
                'success',
                modification ? 'Livre modifie avec succes.' : 'Livre ajoute avec succes.'
            );
            reinitialiserFormulaire();
            await chargerLivres();
        } else if (reponse.status === 422) {
            const erreur = await reponse.json();
            afficherMessage(
                'danger',
                'Saisie invalide. Corrigez les champs suivants :',
                Object.values(erreur.errors).flat()
            );
        } else if (reponse.status === 404) {
            afficherMessage('danger', "Ce livre n'existe plus.");
            await chargerLivres();
        } else {
            afficherMessage('danger', 'Erreur du serveur (statut ' + reponse.status + ').');
        }
    } catch (erreur) {
        afficherMessage('danger', "Impossible de contacter l'API.");
    }
}

async function supprimerLivre(livre) {
    if (!confirm(`Voulez-vous vraiment supprimer le livre « ${livre.titre} » ?`)) {
        return;
    }

    try {
        const reponse = await fetch(`${API_URL}/${livre.id}`, {
            method: 'DELETE',
            headers: { 'Accept': 'application/json' }
        });

        if (reponse.status === 204) {
            afficherMessage('success', 'Livre supprime avec succes.');
            reinitialiserFormulaire();
            await chargerLivres();
        } else if (reponse.status === 404) {
            afficherMessage('danger', "Ce livre n'existe plus.");
            await chargerLivres();
        } else {
            afficherMessage('danger', 'Erreur du serveur (statut ' + reponse.status + ').');
        }
    } catch (erreur) {
        afficherMessage('danger', "Impossible de contacter l'API.");
    }
}

formulaire.addEventListener('submit', envoyerFormulaire);
boutonAnnuler.addEventListener('click', reinitialiserFormulaire);

chargerLivres();