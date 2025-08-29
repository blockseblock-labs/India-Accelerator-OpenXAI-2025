import { create } from 'ipfs-http-client';

const client = create({ url: 'http://127.0.0.1:5001' });

export const uploadToIPFS = async (data: string): Promise<string | null> => {
  try {
    const result = await client.add(data);
    return result.path; // CID
  } catch (error) {
    console.error('IPFS upload error:', error);
    return null;
  }
};
