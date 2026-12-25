// Settings of the Android and iOS apps (same Supabase project as the website). The key is the public one.
// Never put the secret or service_role key here.
window.BALDUR_SITE = {
  url: 'https://iguidesvljcpnidjbick.supabase.co', key: 'sb_publishable_ej8mtMdfzPn4IHhKQIXdFw_YyvHBIZV',   // Supabase: Project settings, API
  site: 'https://baldur-hunt.com',   // the public address
  oldHosts: [],   // old addresses: they send every visitor on to the public one, same page included
  // The next three are only the starting values: Supabase decides (Google: the provider's own switch; the others: the table "settings").
  email: false,                     // sign-in with a code by email: needs an email sender (SMTP) set in Supabase
  google: false,                    // sign-in with Google: needs Google switched on in Supabase
  apple: false,                     // Sign in with Apple: needs Apple switched on in Supabase (needed in the iOS app when Google sign-in is offered)
  // Where the apps are. Empty until they are published: the website then shows "Coming soon".
  stores: { android: '', ios: '' },
  // What is open. Gem packs are sold only inside the apps (Google Play, App Store); everything else costs Gems.
  ui: 1,   // layout: 1 the classic one, 2 the new one (mobile spec Phase B, being tested); a device can switch with ?ui=2 or in Settings
  flags: { shop: true, market: true, rewards: false, paidScans: true, luckBoosters: true },
  operator: '', address: '', regno: '', country: '', contact: ''   // who runs the site (name or company, postal address, registration number, country, email), shown on the legal page
};
