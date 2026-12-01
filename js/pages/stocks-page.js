import {
    chargerStocks,
    ajouterStock,
    modifierStock,
    supprimerStock,
    chargerUnitesStock
}
from "../services/stocks.js";

import {
    SECTIONS_STOCK,
    CATEGORIES_STOCK,
    ICONES_STOCK
}
from "../constants/stocks.js";

import {
    masquerZones
}
from "../utils.js";

let stocks = [];
let unitesStock = [];
let categorieOuverte = null;

window.afficherStocks =
async function() {

    masquerZones(
        "zoneConnexion",
        "zoneBudget",
        "budgetActions"
    );

    document
        .getElementById("sidebar")
        .classList
        .remove("open");

    stocks =
        await chargerStocks();

    unitesStock =
        await chargerUnitesStock();

    dessinerStocks();

};

function dessinerStocks() {

    document.getElementById(
        "contenu"
    ).innerHTML = `

        <h2>
            📦 Gestion des stocks
        </h2>

        ${SECTIONS_STOCK
            .map(section => `

                <div
                    class="enteteSectionCadeauxRepas"
                >

                    <h3>

                        ${ICONES_STOCK[section]}

                        ${section}

                    </h3>

                    <button
                        class="btnAjoutSection"
                        onclick="
                            ouvrirPopupAjoutStock(
                                '${section}'
                            )
                        "
                    >
                        ➕ Produit
                    </button>

                </div>

                ${dessinerSectionStock(
                    section
                )}

            `)
            .join("")}

    `;

}

function dessinerSectionStock(
    section
) {

    return CATEGORIES_STOCK[
        section
    ]
    .map(categorie => {

        const produits =
            stocks.filter(
                p =>
                    p.emplacement
                    === section

                    &&

                    p.categorie
                    === categorie
            );

        const resumeCategorie = {};

        produits.forEach(produit => {

            (produit.stocks || [])
                .forEach(stock => {

                    const mots =
                        stock.unite
                        .trim()
                        .split(/\s+/);

                    const uniteCourte =

                        mots.length === 1

                        ? stock.unite

                        : mots
                            .map(
                                mot =>
                                    mot.charAt(0)
                                    .toUpperCase()
                            )
                            .join("");

                    if (
                        !resumeCategorie[
                            uniteCourte
                        ]
                    ) {

                        resumeCategorie[
                            uniteCourte
                        ] = 0;

                    }

                    resumeCategorie[
                        uniteCourte
                    ] += Number(
                        stock.quantite || 0
                    );

                });

        });

        const texteResume =
            Object.entries(
                resumeCategorie
            )
            .map(
                ([unite, qte]) =>
                    `${qte} ${unite}`
            )
            .join(" ");

        const ouverte =
            categorieOuverte
            ===
            `${section}-${categorie}`;

        return `

            <div
                class="carteRecette"
            >

                <div
                    class="enteteRecette"
                    onclick="
                        toggleCategorieStock(
                            '${section}',
                            '${categorie}'
                        )
                    "
                >

                    ${ouverte ? "▼" : "▶"}

                    ${ICONES_STOCK[categorie]}

                    ${categorie}

                    <span
                        class="resumeCategorieStock"
                    >

                        ${
                            texteResume
                            ? " - " + texteResume
                            : ""
                        }

                    </span>

                </div>

                ${ouverte

                    ? produits
                        .map(
                            dessinerProduit
                        )
                        .join("")

                    : ""

                }

            </div>

        `;

    })
    .join("");

}

window.toggleCategorieStock =
function(
    section,
    categorie
) {

    const cle =
        `${section}-${categorie}`;

    if (
        categorieOuverte
        ===
        cle
    ) {

        categorieOuverte =
            null;

    }
    else {

        categorieOuverte =
            cle;

    }

    dessinerStocks();

};

function dessinerProduit(
    produit
) {

    const nbStocks =
        (
            produit.stocks || []
        ).length;
    
    let texteQuantites = "";
    
    if (nbStocks === 1) {
    
        const stock =
            produit.stocks[0];
    
        texteQuantites =
            `${stock.quantite} ${stock.unite}`;
    
    }
    else {
    
        const total =
            (
                produit.stocks || []
            )
            .reduce(
                (somme, stock) =>
                    somme + Number(
                        stock.quantite || 0
                    ),
                0
            );
    
        texteQuantites =
            `${total} (${nbStocks} stocks)`;
    
    }

    return `

        <div
            class="ligneProduitBDD"
            onclick="
                ouvrirProduitStock(
                    '${produit.id}'
                )
            "
        >
    
            <span>
    
                ${produit.produit}
    
            </span>
    
            <strong>
    
                ${texteQuantites}
    
            </strong>
    
        </div>
    
    `;

}

window.ouvrirPopupAjoutStock =
function(section) {

    document.body.insertAdjacentHTML(
        "beforeend",

        `

        <div
            id="popupStock"
            class="popupFond"
        >

            <div
                class="popupContenu"
            >

                <h3>

                    📦 Nouveau produit

                </h3>

                <label>
                    Catégorie
                </label>

                <select id="stockCategorie">

                    ${CATEGORIES_STOCK[
                        section
                    ]
                    .map(
                        cat => `

                        <option>

                            ${cat}

                        </option>

                    `
                    )
                    .join("")}

                </select>

                <label>
                    Produit
                </label>

                <input
                    id="stockProduit"
                    placeholder="Produit"
                >

                <label>
                    Quantité
                </label>

                <input
                    id="stockQuantite"
                    type="number"
                    step="0.01"
                >

                <label>
                    Unité
                </label>

                <input
                    id="stockUnite"
                    placeholder="Unité"
                    oninput="
                        afficherSuggestionsUnites(
                            this
                        )
                    "
                >

                <div
                    id="suggestionsUnites"
                    class="suggestionsProduits"
                ></div>

                <div
                    class="actionsCoursePopup"
                >

                    <button
                        class="
                            btnAjouterCoursePopup
                        "
                        onclick="
                            enregistrerStock(
                                '${section}'
                            )
                        "
                    >

                        Enregistrer

                    </button>

                    <button
                        class="
                            btnFermerCoursePopup
                        "
                        onclick="
                            document
                            .getElementById(
                                'popupStock'
                            )
                            .remove()
                        "
                    >

                        Fermer

                    </button>

                </div>

            </div>

        </div>

        `

    );

};

window.ouvrirProduitStock =
function(id) {

    const produit =
        stocks.find(
            p => p.id === id
        );

    if (!produit) {
        return;
    }

    document.body.insertAdjacentHTML(
        "beforeend",

        `

        <div
            id="popupProduitStock"
            class="popupFond"
        >

            <div
                class="popupContenu"
            >

                <h3>

                    ${produit.produit}

                </h3>

                <div
                    class="listeStocksProduit"
                >

                    ${(produit.stocks || [])
                        .map(
                            (stock, index) => `

                                <div
                                    class="
                                        ligneStockDetail
                                    "
                                >

                                    <div>

                                        ${stock.unite}

                                    </div>

                                    <div>

                                        ${
                                            stock.quantite
                                        }

                                    </div>

                                    <button
                                        class="
                                            btn-action
                                        "
                                        onclick="
                                            ouvrirConsommationStock(
                                                '${id}',
                                                ${index}
                                            )
                                        "
                                    >

                                        🍴

                                    </button>

                                </div>

                            `
                        )
                        .join("")
                    }

                </div>

                <div
                    style="
                        text-align:center;
                        margin-top:15px;
                    "
                >
                
                    <button
                        class="btnAjouterPersonne"
                        onclick="
                            ouvrirAjoutStockProduit(
                                '${id}'
                            )
                        "
                    >
                        +
                    </button>
                
                </div>

                <div
                    class="actionsCoursePopup"
                >

                    <button
                        class="
                            btnFermerCoursePopup
                        "
                        onclick="
                            fermerPopupProduitStock()
                        "
                    >
                    
                        Fermer
                    
                    </button>

                </div>

            </div>

        </div>

        `

    );

};

window.fermerPopupProduitStock =
async function() {

    document
        .getElementById(
            "popupProduitStock"
        )
        ?.remove();

    await afficherStocks();

};

window.ouvrirConsommationStock =
function(
    produitId,
    stockIndex
) {

    const produit =
        stocks.find(
            p => p.id === produitId
        );

    if (!produit) {
        return;
    }

    const stock =
        produit.stocks[stockIndex];

    document.body.insertAdjacentHTML(
        "beforeend",

        `

        <div
            id="popupConsommationStock"
            class="popupFond"
        >

            <div
                class="popupContenu"
            >

                <h3>

                    ${produit.produit}

                </h3>

                <label>

                    Quantité disponible

                </label>

                <div
                    class="valeurStockDisponible"
                >

                    ${stock.quantite}
                    ${stock.unite}

                </div>

                <label>

                    Quantité à consommer

                </label>

                <input
                    id="quantiteConsommee"
                    type="number"
                    step="0.01"
                >

                <div
                    class="actionsCoursePopup"
                >

                    <button
                        class="
                            btnAjouterCoursePopup
                        "
                        onclick="
                            validerConsommationStock(
                                '${produitId}',
                                ${stockIndex}
                            )
                        "
                    >

                        Valider

                    </button>

                    <button
                        class="
                            btnFermerCoursePopup
                        "
                        onclick="
                            document
                            .getElementById(
                                'popupConsommationStock'
                            )
                            .remove()
                        "
                    >
                    
                        Fermer
                    
                    </button>

                </div>

            </div>

        </div>

        `

    );

};

window.ouvrirAjoutStockProduit =
function(id) {

    const produit =
        stocks.find(
            p => p.id === id
        );

    if (!produit) {
        return;
    }

    document.body.insertAdjacentHTML(
        "beforeend",

        `

        <div
            id="popupAjoutStockProduit"
            class="popupFond"
        >

            <div
                class="popupContenu"
            >

                <h3>

                    ${produit.produit}

                </h3>

                <label>
                    Quantité
                </label>

                <input
                    id="nouvelleQuantiteStock"
                    type="number"
                    step="0.01"
                >

                <label>
                    Unité
                </label>

                <input
                    id="nouvelleUniteStock"
                    oninput="
                        afficherSuggestionsUnitesAjout(
                            this
                        )
                    "
                >

                <div
                    id="suggestionsUnitesAjout"
                    class="suggestionsProduits"
                ></div>

                <div
                    class="actionsCoursePopup"
                >

                    <button
                        class="
                            btnAjouterCoursePopup
                        "
                        onclick="
                            ajouterQuantiteProduit(
                                '${id}'
                            )
                        "
                    >

                        Valider

                    </button>

                    <button
                        class="
                            btnFermerCoursePopup
                        "
                        onclick="
                            document
                            .getElementById(
                                'popupAjoutStockProduit'
                            )
                            .remove()
                        "
                    >

                        Fermer

                    </button>

                </div>

            </div>

        </div>

        `

    );

};

window.afficherSuggestionsUnitesAjout =
function(champ) {

    const texte =
        champ.value
        .toLowerCase();

    const conteneur =
        document.getElementById(
            "suggestionsUnitesAjout"
        );

    if (
        texte.length < 1
    ) {

        conteneur.innerHTML =
            "";

        return;

    }

    conteneur.innerHTML =

        unitesStock

        .filter(
            unite =>
        
                unite
                .toLowerCase()
                .split(" ")
                .some(
                    mot =>
                        mot.startsWith(
                            texte
                        )
                )
        )

        .slice(0, 5)

        .map(
            unite => `

                <div
                    class="suggestionProduit"
                    onclick="
                        choisirUniteAjout(
                            '${unite}'
                        )
                    "
                >

                    ${unite}

                </div>

            `
        )

        .join("");

};

window.choisirUniteAjout =
function(unite) {

    document.getElementById(
        "nouvelleUniteStock"
    ).value =
        unite;

    document.getElementById(
        "suggestionsUnitesAjout"
    ).innerHTML =
        "";

};

window.ajouterQuantiteProduit =
async function(id) {

    const produit =
        stocks.find(
            p => p.id === id
        );

    if (!produit) {
        return;
    }

    const quantite =
        Number(
            document.getElementById(
                "nouvelleQuantiteStock"
            ).value
        );

    const unite =
        document.getElementById(
            "nouvelleUniteStock"
        )
        .value
        .trim();

    const nouveauxStocks =
        [
            ...(produit.stocks || [])
        ];

    const stockExistant =
        nouveauxStocks.find(
            s =>
                s.unite
                .toLowerCase()
                ===
                unite
                .toLowerCase()
        );

    if (stockExistant) {

        const fusionner =
            confirm(
                `Une unité "${unite}" existe déjà.\n\nVoulez-vous fusionner les quantités ?`
            );

        if (fusionner) {

            stockExistant.quantite +=
                quantite;

        } else {

            nouveauxStocks.push({

                quantite,

                unite

            });

        }

    } else {

        nouveauxStocks.push({

            quantite,

            unite

        });

    }

    await modifierStock(
        produit.id,
        {
            stocks:
                nouveauxStocks
        }
    );

    document
        .getElementById(
            "popupAjoutStockProduit"
        )
        ?.remove();

    document
        .getElementById(
            "popupProduitStock"
        )
        ?.remove();

    afficherStocks();

};

window.afficherSuggestionsUnites =
function(champ) {

    const texte =
        champ.value
        .toLowerCase();

    if (
        texte.length < 1
    ) {

        document.getElementById(
            "suggestionsUnites"
        ).innerHTML = "";

        return;

    }

    document.getElementById(
        "suggestionsUnites"
    ).innerHTML =

        unitesStock

        .filter(
            unite =>
        
                unite
                .toLowerCase()
                .split(" ")
                .some(
                    mot =>
                        mot.startsWith(
                            texte
                        )
                )
        )

        .slice(0, 5)

        .map(
            unite => `

                <div
                    class="suggestionProduit"
                    onclick="
                        choisirUnite(
                            '${unite}'
                        )
                    "
                >

                    ${unite}

                </div>

            `
        )

        .join("");

};

window.choisirUnite =
function(unite) {

    document.getElementById(
        "stockUnite"
    ).value =
        unite;

    document.getElementById(
        "suggestionsUnites"
    ).innerHTML = "";

};

window.enregistrerStock =
async function(
    section
) {

    const produit =
        document.getElementById(
            "stockProduit"
        )
        .value
        .trim()
        .replace(/\s+/g, " ");

    const categorie =
        document.getElementById(
            "stockCategorie"
        ).value;

    const quantite =
        Number(
            document.getElementById(
                "stockQuantite"
            ).value
        );

    const unite =
        document.getElementById(
            "stockUnite"
        )
        .value
        .trim();

    if (!produit || !unite || !quantite) {

        alert(
            "Veuillez renseigner le produit, la quantité et l'unité."
        );
    
        return;
    
    }
    
    const produitExistant =
        stocks.find(
            p =>

                p.emplacement === section

                &&

                p.categorie === categorie

                &&

                p.produit.toLowerCase()
                    ===
                    produit.toLowerCase()
        );

    if (produitExistant) {

        const nouveauxStocks =
            [
                ...(produitExistant.stocks || [])
            ];

        const stockExistant =
            nouveauxStocks.find(
                s =>

                    s.unite
                        .trim()
                        .toLowerCase()

                    ===

                    unite
                        .trim()
                        .toLowerCase()
            );

        if (stockExistant) {

            const fusionner =
                confirm(
                    `Une unité "${unite}" existe déjà.\n\nVoulez-vous fusionner les quantités ?`
                );

            if (fusionner) {

                stockExistant.quantite +=
                    quantite;

            } else {

                nouveauxStocks.push({

                    quantite,

                    unite

                });

            }

        } else {

            nouveauxStocks.push({

                quantite,

                unite

            });

        }

        await modifierStock(
            produitExistant.id,
            {
                stocks:
                    nouveauxStocks
            }
        );

    }
    else {

        await ajouterStock({

            emplacement:
                section,

            categorie,

            produit,

            stocks: [

                {

                    quantite,

                    unite

                }

            ]

        });

    }

    document
        .getElementById(
            "popupStock"
        )
        .remove();

    afficherStocks();

};

window.validerConsommationStock =
async function(
    produitId,
    stockIndex
) {

    const produit =
        stocks.find(
            p => p.id === produitId
        );

    if (!produit) {
        return;
    }

    const consommation =
        Number(
            document.getElementById(
                "quantiteConsommee"
            ).value
        );

    if (
        !consommation ||
        consommation <= 0
    ) {
        return;
    }

    const stocksProduit =
        [...produit.stocks];

    const nbLignesAvant =
        stocksProduit.length;
    
    stocksProduit[
        stockIndex
    ].quantite -= consommation;

    if (
        stocksProduit[
            stockIndex
        ].quantite <= 0
    ) {

        stocksProduit.splice(
            stockIndex,
            1
        );

    }

    if (
        stocksProduit.length === 0
    ) {

        await supprimerStock(
            produitId
        );

    }
    else {

        await modifierStock(
            produitId,
            {
                stocks:
                    stocksProduit
            }
        );

    }

    document
        .getElementById(
            "popupConsommationStock"
        )
        ?.remove();
    
    if (
        nbLignesAvant > 1
        &&
        stocksProduit.length > 0
    ) {

    
        document
            .getElementById(
                "popupProduitStock"
            )
            ?.remove();
    
        ouvrirProduitStock(
            produitId
        );
    
    }
    else {
    
        document
            .getElementById(
                "popupProduitStock"
            )
            ?.remove();
    
        await afficherStocks();
    
    }

};
