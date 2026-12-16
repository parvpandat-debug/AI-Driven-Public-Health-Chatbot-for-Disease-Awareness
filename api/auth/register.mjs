import { handleApiRequest } from '../../server/authCore.mjs';

export default async function handler(req, res) {
  await handleApiRequest(req, res, '/api/auth/register');
}
