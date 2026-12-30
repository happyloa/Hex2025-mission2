import AOS from "aos";
import "aos/dist/aos.css";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:mounted", () => {
    document.documentElement.classList.add("aos-enabled");
  });
  nuxtApp.hook("app:suspense:resolve", () => {
    AOS.init({
      duration: 750,
      offset: 0,
      easing: "ease-out-quart",
      once: true,
    });
  });
});
