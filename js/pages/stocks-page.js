import {
    chargerStocks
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

    const stocks =
        await chargerStocks();

    dessinerStocks(
        stocks
    );

};

function dessinerStocks(
    stocks
) {

    let html =
        `
        <h2>
            📦 Gestion des stocks
        </h2>
        `;

    SECTIONS_STOCK.forEach(
        section => {

            html += `

                <div
                    class="enteteStock"
                >

                    <h3>

                        ${
                            ICONES_STOCK[
                                section
                            ]
                        }

                        ${section}

                    </h3>

                </div>

            `;

            CATEGORIES_STOCK[
                section
            ].forEach(
                categorie => {

                    const produits =
                        stocks.filter(
                            p =>
                                p.emplacement
                                === section

                                &&

                                p.categorie
                                === categorie
                        );

                    html += `

                        <div
                            class="blocCategorieStock"
                        >

                            <div
                                class="titreCategorieStock"
                            >

                                ${
                                    ICONES_STOCK[
                                        categorie
                                    ]
                                }

                                ${categorie}

                            </div>

                            ${produits.length === 0
                                ? `
                                    <div
                                        class="
                                            stockVide
                                        "
                                    >
                                        Aucun produit
                                    </div>
                                `
                                : produits
                                    .map(
                                        produit => `
                                        
                                        <div
                                            class="
                                                ligneStock
                                            "
                                        >

                                            <span>

                                                ${
                                                    produit.produit
                                                }

                                            </span>

                                            <span>

                                                ${
                                                    produit.stocks
                                                        ?.map(
                                                            s => `
                                                            ${s.quantite}
                                                            ${s.unite}
                                                            `
                                                        )
                                                        .join(
                                                            ", "
                                                        )
                                                        || ""
                                                }

                                            </span>

                                        </div>

                                        `
                                    )
                                    .join("")
                            }

                        </div>

                    `;

                }
            );

        }
    );

    document
        .getElementById(
            "contenu"
        )
        .innerHTML =
        html;

}
