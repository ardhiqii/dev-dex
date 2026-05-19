export default defineContentScript({
  matches: ["*://*.github.com/*"],
  main() {
    const { pathname } = window.location;
    console.log("TEST CONTENT");
    // e.g., "/aufaroot" → segments = ["aufaroot"]
    const segments = pathname.split("/").filter(Boolean);
    // Profile page: github.com/{username}
    if (segments.length === 1) {
      const username = segments[0];
      // DOM: grab display name from profile header
      const nameEl = document.querySelector('.p-name, [itemprop="name"]');
      const displayName = nameEl?.textContent?.trim();
      // DOM: avatar alt text often has @username
      const avatar = document.querySelector("img.avatar-user");
      const avatarAlt = avatar?.getAttribute("alt");
      console.log("GitHub user:", username);
      console.log("Display name:", displayName);
      console.log("Avatar alt:", avatarAlt);
    }
  },
});
