import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { Barriere } from "./components/Barriere"
import { initSync } from "./lib/sync"
import { chargerContenu } from "./lib/store"

/* Une version plus récente a remplacé les fichiers : on recharge une fois pour la prendre. */
window.addEventListener("vite:preloadError", (e) => {
  try {
    if (!navigator.onLine || sessionStorage.getItem("rulia-recharge")) return
    sessionStorage.setItem("rulia-recharge", "1")
  } catch {
    return
  }
  e.preventDefault()
  location.reload()
})

/* Le contenu du métier choisi est chargé avant le premier affichage : le chemin apparaît complet. */
/* Au plus 1,5 s : sur un réseau lent, l'application s'ouvre et la voie Métier arrive ensuite. */
await Promise.race([chargerContenu(), new Promise((r) => setTimeout(r, 1500))])
initSync()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Barriere>
      <App />
    </Barriere>
  </StrictMode>,
)
/* Chargement réussi : la prochaine mise à jour pourra de nouveau recharger la page. */
setTimeout(() => {
  try {
    sessionStorage.removeItem("rulia-recharge")
  } catch {
    /* stockage indisponible */
  }
}, 10000)
