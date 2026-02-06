import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const IV = crypto.randomBytes(16); 
const ENCRYPTION_KEY = crypto.randomBytes(32); 

export const encrypt = (phone) => {

    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, IV);
    let encrypted = cipher.update(phone, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${IV.toString('hex')}:${encrypted}`;


}

export const decrypt = (encryptedPhone) => {
    const [ivHex, encryptedData] = encryptedPhone.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}