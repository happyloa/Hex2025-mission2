export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:mounted", () => {
    document.documentElement.classList.add("aos-enabled");
  });
});
