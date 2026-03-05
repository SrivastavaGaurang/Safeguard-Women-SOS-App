const CryptoJS = require('crypto-js');

const SECRET_KEY = process.env.ENCRYPTION_KEY || 'default_key_change_me_in_production';

/**
 * Encrypt a plaintext string using AES-256.
 * Use for sensitive location data before storing to Firestore.
 * @param {string} text - Plaintext to encrypt
 * @returns {string} - Encrypted ciphertext
 */
const encrypt = (text) => {
    return CryptoJS.AES.encrypt(String(text), SECRET_KEY).toString();
};

/**
 * Decrypt an AES-256 encrypted string.
 * @param {string} ciphertext
 * @returns {string} - Decrypted plaintext
 */
const decrypt = (ciphertext) => {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Encrypt a location object { latitude, longitude }.
 * Stores each coordinate separately encrypted.
 * @param {{ latitude: number, longitude: number }} location
 * @returns {{ lat: string, lng: string }}
 */
const encryptLocation = (location) => ({
    lat: encrypt(location.latitude),
    lng: encrypt(location.longitude),
});

/**
 * Decrypt an encrypted location object.
 * @param {{ lat: string, lng: string }} encrypted
 * @returns {{ latitude: number, longitude: number }}
 */
const decryptLocation = (encrypted) => ({
    latitude: parseFloat(decrypt(encrypted.lat)),
    longitude: parseFloat(decrypt(encrypted.lng)),
});

module.exports = { encrypt, decrypt, encryptLocation, decryptLocation };
