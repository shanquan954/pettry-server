import * as crypto from 'crypto';

/**
 * 计算文件哈希
 * @param filePath 文件路径
 * @param algorithm 哈希算法，比如 'md5', 'sha256'
 * @returns 哈希字符串
 */
function calculateFileHash(buffer: Buffer, algorithm: 'md5' | 'sha1' | 'sha256' = 'md5'): string {
    return crypto.createHash(algorithm).update(buffer).digest('hex');
}


export { calculateFileHash };

