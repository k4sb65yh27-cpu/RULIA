import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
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
await chargerContenu()
initSync()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
