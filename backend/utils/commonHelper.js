


import crypto from 'crypto';
import jwt from "jsonwebtoken";

export async function getDiscountedPrice(
    price,
    discount_type,
    discount_value,
    discount_start_date,
    discount_end_date
) {
    // Ensure base price is numeric
    const basePrice = parseFloat(price) || 0;
    if (!basePrice) return 0;

    const now = new Date();

    // Parse dates safely
    const start = discount_start_date ? new Date(discount_start_date) : null;
    const end = discount_end_date ? new Date(discount_end_date) : null;

    // If no valid discount date range → no discount
    const isWithinRange =
        (!start || now >= start) && (!end || now <= end);



    if (isWithinRange && discount_type && discount_value) {
        let discountedPrice = basePrice;

        if (discount_type === 'flat' || discount_type === 'amount') {
            discountedPrice = basePrice - discount_value;
        } else if (
            discount_type === 'percent' ||
            discount_type === 'percentage'
        ) {
            discountedPrice = basePrice - (basePrice * discount_value) / 100;
        }

        // Prevent negative or invalid results
        if (isNaN(discountedPrice) || discountedPrice < 0) return basePrice;

        return parseFloat(discountedPrice.toFixed(2));
    }

    // No valid discount active
    return parseFloat(basePrice.toFixed(2));
}

export async function getDiscountedFlashDealProduct(
    discount_start_date = '',
    discount_end_date = ''
) {
    const now = new Date();
    const start = discount_start_date ? new Date(discount_start_date) : null;
    const end = discount_end_date ? new Date(discount_end_date) : null;
    const isWithinRange = (!start || now >= start) && (!end || now <= end);

    if (isWithinRange) return true;
    return false;
}

export async function calculateShipping(weightKg = 0, baseWeight = 1, extraRate = 20, baseShipping = 0) {
    // weightKg      → total order weight in KG
    // baseWeight    → how many KG are included in base shipping (dynamic)
    // extraRate     → cost per extra KG beyond base weight
    // baseShipping  → base charge before adding extra weight costs


    if (weightKg <= baseWeight) return baseShipping;

    const extraWeight = Math.ceil(weightKg - baseWeight); // round up each extra kg
    const extraCharge = extraWeight * extraRate;

    return baseShipping + extraCharge;
}

export async function generateOrderCode(isHyphen = false) {
    const now = new Date();

    const pad = (n) => n.toString().padStart(2, "0");

    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1); // 0-based month
    const day = pad(now.getDate());
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());

    const randomNumber = Math.floor(Math.random() * 90) + 10; // random 10-99
    if (isHyphen) return `${year}${month}${day}${hours}-${minutes}${seconds}${randomNumber}`;
    return `${year}${month}${day}${hours}${minutes}${seconds}${randomNumber}`;
}

export async function generateUrlFriendlyId(byteLength = 12) {
    // 1. Generate cryptographically secure random bytes
    const randomBytes = crypto.randomBytes(byteLength);

    // 2. Convert the bytes to a Base64 URL-safe string.
    // Base64 uses 6 bits per character, so 12 bytes gives 16 characters.
    // Base64url is a variant that replaces '+' with '-' and '/' with '_'.
    let base64String = randomBytes.toString('base64url');

    // 3. Remove trailing padding characters (=) which Base64 uses, 
    // to make it even cleaner for URLs.
    base64String = base64String.replace(/=/g, '');

    return base64String;
}

export async function checkAuth(req) {
    let data = "";
    const JWT_SECRET = process.env.JWT_SECRET;
    const authHeader = req?.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return data;
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return false;
        data = user;
    });
    return data;
}


