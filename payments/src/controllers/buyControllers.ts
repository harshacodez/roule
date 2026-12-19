import { Context, status } from "elysia";
import { db } from "../firebase";
import { products } from "../data";
import { FieldValue } from "firebase-admin/firestore";


export const buy = async (c: Context) => {
    const body = c.body as { productId?: string; productType?: string } | null | undefined;
    const productId = body?.productId;
    const productType = body?.productType;

    if (!productId || typeof productId !== "string" || !productType || typeof productType !== "string") {
        return status(400, {
            message: "Missing or invalid productId or productType",
        });
    }

    const decodedToken = (c as any).decodedToken;

    let product = products.find(p => p.name == productId && p.type == productType);

    // Custom Monopoly boards: productId is the custom board theme id (e.g. UUID); 300 coins
    if (!product && productType === "monopoly" && productId && productId.length >= 1) {
        product = { name: productId, type: "monopoly", price: 300 };
    }

    if (!product) {
        return status(404, {
            "message": "Product not found",
        })
    }

    console.log(decodedToken.uid, "UID UID")

    const userBalance = await db.collection('balance').doc(decodedToken.uid).get();

    if (!userBalance.exists) {
        return status(401, {
            "message": "Insufficient coins",
        })
    }

    const canBuy: boolean = userBalance.data()?.balance >= product?.price!;

    if (!canBuy) {
        return status(401, {
            "message": "Insufficient coins",
        })
    }



    const purchase = {
        productId: product?.name,
        productType: product?.type,
        purchaseDate: new Date(),
    }

    const purchases = await db.collection('purchases').doc(decodedToken.uid).get();
    const alreadyPurchased = purchases.data()?.purchases?.some((purchase: any) => purchase.productId == product?.name && purchase.productType == product?.type);

    if (alreadyPurchased) {
        return status(400, {
            "message": "You already purchased this product",
        })
    }

    const newBalance = userBalance.data()?.balance - product?.price!;

    await db.collection('balance').doc(decodedToken.uid).set({
        balance: newBalance,
    })

    await db.collection('purchases').doc(decodedToken.uid).set({
        purchases: FieldValue.arrayUnion(purchase),

    }, { merge: true })

    return status(200, {
        "message": "Success",
        "newBalance": newBalance,
    })


}

export const getPurchases = async (c: Context) => {

    const { productType } = c.params as { productType: string };

    const decodedToken = (c as any).decodedToken;

    if (productType == "all") {
        const purchases = await db.collection('purchases').doc(decodedToken.uid).get();
        return status(200, {
            "purchases": purchases.data()?.purchases ?? [],
        })
    }

    const purchases = await db.collection('purchases').doc(decodedToken.uid).get();
    const purchasesData: any[] = purchases.data()?.purchases ?? [];
    const purchasesFiltered = purchasesData.filter((purchase: any) => purchase.productType == productType);
    const purchaseStrings: string[] = purchasesFiltered.map((purchase: any) => purchase.productId);
    return status(200, {
        "purchases": purchaseStrings,
    })

}

export const getBalance = async (c: Context) => {
    const decodedToken = (c as any).decodedToken;
    const balanceDoc = await db.collection('balance').doc(decodedToken.uid).get();
    if (!balanceDoc.exists) {
        return status(200, { balance: 0 })
    }
    const raw = balanceDoc.data()?.balance;
    const balance = typeof raw === 'number' ? raw : 0;
    return status(200, { balance })
}

export const purchaseCheck = async (c: Context) => {
    const { productId, productType } = c.body as { productId: string, productType: string };
    const decodedToken = (c as any).decodedToken;
    const productExists = products.some(p => p.name == productId && p.type == productType);
    const isCustomMonopolyBoard = productType === "monopoly" && productId && !productExists;
    if (!productExists && !isCustomMonopolyBoard) {
        return status(404, {
            "message": "Product not found",
        })
    }

    const userPurchases = await db.collection('purchases').doc(decodedToken.uid).get();
    const userPurchasesData = userPurchases.data()?.purchases;
    const userPurchased = userPurchasesData?.some((purchase: any) => purchase.productId == productId && purchase.productType == productType);
    if (userPurchased) {
        return status(200, {
            "purchased": true,
        })
    }

    return status(200, {
        "purchased": false,
    })
}
