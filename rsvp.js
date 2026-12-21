(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var form = document.getElementById("rsvp-form");
  var statusEl = document.getElementById("rsvp-status");
  var attendingFields = document.getElementById("attending-fields");

  // Playlist button
  var playlist = document.getElementById("playlist-link");
  if (playlist && /^https:\/\/open\.spotify\.com\//.test(cfg.SPOTIFY_PLAYLIST_URL || "")) {
    playlist.href = cfg.SPOTIFY_PLAYLIST_URL;
    playlist.target = "_blank";
    playlist.textContent = "Open the playlist";
    playlist.removeAttribute("aria-disabled");
  } else if (playlist) {
    playlist.addEventListener("click", function (e) { e.preventDefault(); });
  }

  if (!form) return;

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function toggleAttending() {
    var choice = form.querySelector('input[name="attending"]:checked');
    var declined = choice && choice.value === "no";
    attendingFields.classList.toggle("is-hidden", !!declined);
  }
  form.querySelectorAll('input[name="attending"]').forEach(function (el) {
    el.addEventListener("change", toggleAttending);
  });

  function clean(v, max) {
    return (v || "").toString().trim().slice(0, max);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Bots fill hidden fields; people do not.
    if (form.website.value) { setStatus("Thank you.", "ok"); return; }

    var name = clean(form.full_name.value, 120);
    var email = clean(form.email.value, 200);
    var choice = form.querySelector('input[name="attending"]:checked');

    if (!name) { setStatus("Please enter your name.", "err"); form.full_name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setStatus("Please enter a valid email address.", "err"); form.email.focus(); return; }
    if (!choice) { setStatus("Please tell us whether you can come.", "err"); return; }

    var attending = choice.value === "yes";
    var events = attending
      ? Array.prototype.map.call(form.querySelectorAll('input[name="events"]:checked'), function (el) { return el.value; })
      : [];

    var payload = {
      full_name: name,
      email: email,
      attending: attending,
      plus_one_name: attending ? clean(form.plus_one_name.value, 120) || null : null,
      events: events,
      dietary: attending ? clean(form.dietary.value, 300) || null : null,
      song: attending ? clean(form.song.value, 200) || null : null,
      message: clean(form.message.value, 1000) || null
    };

    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
      setStatus("Replies open with the printed invitations. Thank you for checking.", "err");
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus("Sending...");

    fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/rsvps", {
      method: "POST",
      headers: {
        "apikey": cfg.SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + cfg.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        toggleAttending();
        setStatus(attending
          ? "Thank you, " + name.split(" ")[0] + ". We cannot wait to celebrate with you."
          : "Thank you for letting us know. You will be missed.", "ok");
      })
      .catch(function () {
        setStatus("Something went wrong. Please try again, or reply to us directly.", "err");
      })
      .then(function () { button.disabled = false; });
  });
})();
