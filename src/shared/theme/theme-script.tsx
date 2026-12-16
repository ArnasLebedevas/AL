/**
 * Runs before first paint:
 * - applies the visitor's stored theme, or light by default, with no flash;
 * - decides whether the intro monogram plays (first visit per session, and
 *   only when the visitor hasn't asked for reduced motion).
 * Without JS neither runs: the page renders in the light theme with no intro.
 */
const script = `(()=>{var d=document.documentElement;try{var s=localStorage.getItem("al-theme");d.dataset.theme=s==="dark"?"dark":"light";}catch(e){d.dataset.theme="light";}try{if(!sessionStorage.getItem("al-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play";sessionStorage.setItem("al-intro","1");}}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
