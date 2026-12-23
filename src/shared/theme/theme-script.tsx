/**
 * Runs before first paint:
 * - applies the visitor's stored theme, or light by default, with no flash;
 * - decides whether the land rises as an intro: once per session, on a home page
 *   opened at the top, and only when the visitor hasn't asked for reduced motion;
 * - marks a page that arrives through the CV view transition (see motion.css).
 * Without JS none of it runs: the page renders in the light theme with no intro.
 */
const script = `(()=>{var d=document.documentElement;try{var s=localStorage.getItem("al-theme");d.dataset.theme=s==="dark"?"dark":"light";}catch(e){d.dataset.theme="light";}try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("al-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play";sessionStorage.setItem("al-intro","1");}}catch(e){}addEventListener("pagereveal",function(e){if(e.viewTransition)d.dataset.fromSheet=""});})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
