// Edge Function "game": the Baldur Hunt game server (server/edge.mjs). Gem packs come from the app stores; the old Devnet payment code is switched off. No key is kept in the code:
// the database key comes from the platform, and a payout signer exists only if the operator sets PAYOUT_SECRET_KEY in the function's secrets.
import { makeEdge, makeSigner } from './edge.mjs';
import './core.mjs'; import './dig.mjs'; import './quest.mjs'; import './iap.mjs'; import './pay.mjs'; import './sol.mjs';   // every module named here, so the Supabase CLI uploads all of them
import CAT from './catalog.js';
const env = (k: string) => Deno.env.get(k) || '', pick = (k: string) => { try { return JSON.parse(env(k) || '{}').default || ''; } catch (_) { return ''; } };
const edge = makeEdge({
  CAT, url: env('SUPABASE_URL'), key: pick('SUPABASE_SECRET_KEYS') || env('SUPABASE_SERVICE_ROLE_KEY'), anon: pick('SUPABASE_PUBLISHABLE_KEYS') || env('SUPABASE_ANON_KEY'),
  // A dedicated RPC provider may be set as the secret SOLANA_RPC_URL (https only); the server checks it answers for Devnet before every use.
  chain: { rpc: /^https:\/\/[^\s]+$/.test(env('SOLANA_RPC_URL')) ? env('SOLANA_RPC_URL') : 'https://api.devnet.solana.com', genesis: 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1', mint: 'CiktLBSbpeaaeEmjD5pugRMmG7tyiE3MPGZ4MYvEzEtA', revenue: '2TQeymaLqUQ5ZfwGFgTFkE31CjBhuHUpSZKeCDwPLKTm', decimals: 9 },
  hosts: ['baldur-hunt.com', 'www.baldur-hunt.com'], origin: '*',
  iap: { bundle: env('APPLE_BUNDLE_ID') || 'com.baldurhunt.game', pkg: env('GOOGLE_PLAY_PACKAGE') || 'com.baldurhunt.game', google: (() => { try { return JSON.parse(env('GOOGLE_PLAY_SERVICE_ACCOUNT') || 'null'); } catch (_) { return null; } })(), eur: { gems500: 4.99, gems1000: 9.99, gems1500: 14.49, gems2000: 18.99, gems5000: 44.99 }, off: env('IAP_OFF') === '1' },
  signer: await makeSigner(env('PAYOUT_SECRET_KEY')).catch((e: Error) => { console.error('payout signer:', e.message); return null; }), log: (...a: unknown[]) => console.log(...a)
});
Deno.serve((req: Request) => edge.handle(req));
