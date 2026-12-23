// Public settings for the site. Nothing here is secret.
// The Supabase anon key is designed to be public: the database rules in
// supabase/rsvp.sql only allow it to add replies, never to read them.
window.SITE_CONFIG = {
  SUPABASE_URL: "",       // e.g. "https://abcdefghijkl.supabase.co"
  SUPABASE_ANON_KEY: "",  // Project Settings > API > anon public key
  SPOTIFY_PLAYLIST_URL: "https://open.spotify.com/playlist/4qv2VmlKpCQtn3WqlXBXWz?si=5UgMhd8FQM2mUTEVg9Wo7A&utm_source=copy-link&pt=0b7854534b172416a5594a3cd75de438&pi=QNyu7OLESLyBt&sci=spotify%3Acard-config%3A3cFEx0g0zX7fcwgE1qIQEQ" // collaborative invite link, created 23 Dec 2026, valid 7 days
};
