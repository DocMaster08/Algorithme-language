import { boot } from "./account/client.js";

// Download page dependencies early, but evaluate modules owning journals only
// after the account store is selected. A failed import must leave a usable page.
export async function start(open: () => Promise<unknown>) {
  try {
    if ((await boot()) === false) return;
    await open();
    document.dispatchEvent(new Event("launch-ready"));
  } catch {
    if (document.querySelector("#app [data-signout]"))
      document.dispatchEvent(new Event("launch-ready"));
    else document.dispatchEvent(new Event("launch-failed"));
  }
}
