import type { NextApiRequest, NextApiResponse } from 'next';
import { uploadToIPFS } from '../lib/ipfs';

type Data = {
  cid?: string;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  if (req.method === 'POST') {
    const { content } = req.body as { content?: string };

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const cid = await uploadToIPFS(content);

    if (cid) {
      return res.status(200).json({ cid });
    } else {
      return res.status(500).json({ error: 'Failed to upload to IPFS' });
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
