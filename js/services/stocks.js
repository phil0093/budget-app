import { db }
from "../firebase-config.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
}
from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

export async function chargerStocks() {

    const snapshot =
        await getDocs(
            collection(
                db,
                "stocks"
            )
        );

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));

}

export async function ajouterStock(
    donnees
) {

    await addDoc(
        collection(
            db,
            "stocks"
        ),
        donnees
    );

}

export async function modifierStock(
    id,
    donnees
) {

    await updateDoc(
        doc(
            db,
            "stocks",
            id
        ),
        donnees
    );

}

export async function supprimerStock(
    id
) {

    await deleteDoc(
        doc(
            db,
            "stocks",
            id
        )
    );

}

export async function chargerUnitesStock() {

    const stocks =
        await chargerStocks();

    const unites =
        new Set();

    stocks.forEach(
        produit => {

            (
                produit.stocks || []
            ).forEach(
                stock => {

                    if (
                        stock.unite
                    ) {

                        unites.add(
                            stock.unite
                        );

                    }

                }
            );

        }
    );

    return [...unites]
        .sort();

}
