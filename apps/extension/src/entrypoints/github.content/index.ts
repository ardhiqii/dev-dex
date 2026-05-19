import { injectToPinnedRepos } from "@/utils/injector";

export default defineContentScript({
  matches: ["*://*.github.com/*"],
  main() {
    const { pathname } = window.location;
    console.log("TEST CONTENT");
    // e.g., "/aufaroot" → segments = ["aufaroot"]
    const segments = pathname.split("/").filter(Boolean);
    // Profile page: github.com/{username}
    if (segments.length === 1) {
      injectToPinnedRepos()
    }
  },
});