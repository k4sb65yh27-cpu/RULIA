import { Component, type ReactNode } from "react"
import { exportJson } from "@/lib/store"

/** Une erreur d'affichage ne doit pas laisser un écran blanc : la progression reste exportable. */
export class Barriere extends Component<{ children: ReactNode }, { ko: boolean }> {
  state = { ko: false }
  static getDerivedStateFromError() {
    return { ko: true }
  }
  render() {
    if (!this.state.ko) return this.props.children
    return (
      <main className="mx-auto grid min-h-dvh max-w-md content-center gap-3 px-5">
        <h1 className="text-2xl font-black">L'écran n'a pas pu s'afficher</h1>
        <p>Votre progression est toujours enregistrée. Rechargez la page ; si le problème revient, exportez votre sauvegarde avant toute autre action.</p>
        <button type="button" className="btn3d" onClick={() => location.reload()}>Recharger</button>
        <button
          type="button"
          className="tile justify-center"
          onClick={() => {
            const a = document.createElement("a")
            a.href = URL.createObjectURL(new Blob([exportJson()], { type: "application/json" }))
            a.download = "rulia-sauvegarde.json"
            a.click()
          }}
        >
          Exporter ma sauvegarde
        </button>
      </main>
    )
  }
}
