// Public settings for the site. Nothing here is secret.
// The Supabase anon key is designed to be public: the database rules in
// supabase/rsvp.sql only allow it to add replies, never to read them.
window.SITE_CONFIG = {
  SUPABASE_URL: "",       // e.g. "https://abcdefghijkl.supabase.co"
  SUPABASE_ANON_KEY: "",  // Project Settings > API > anon public key
  SPOTIFY_PLAYLIST_URL: "" // collaborative playlist invite link
};
