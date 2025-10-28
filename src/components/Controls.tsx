"use client"

import type React from "react"
import { useReactFlow, Panel } from "reactflow"
import { ZoomIn, ZoomOut, Maximize2, Trash2, Download, Sun, Moon } from "lucide-react"
import { toPng } from "html-to-image"

function downloadImage(dataUrl: string) {
  const a = document.createElement("a")
  a.setAttribute("download", "json-tree.png")
  a.setAttribute("href", dataUrl)
  a.click()
}

interface ControlsProps {
  onClear: () => void
  theme: "light" | "dark"
  onToggleTheme: () => void
}

const Controls: React.FC<ControlsProps> = ({ onClear, theme, onToggleTheme }) => {
  const { zoomIn, zoomOut, fitView } = useReactFlow()

  const handleDownload = async () => {
    const rootSelectors = [".react-flow", ".reactflow-wrapper", ".react-flow__renderer", ".react-flow__viewport"]
    let root: Element | null = null
    for (const s of rootSelectors) {
      root = document.querySelector(s)
      if (root) break
    }

    if (!root) {
      console.error("React Flow root element not found for export")
      return
    }

    function inlineStyles(source: Element, target: Element) {
      const computed = window.getComputedStyle(source as Element)
      let cssText = ""
      for (let i = 0; i < computed.length; i++) {
        const prop = computed[i]
        const val = computed.getPropertyValue(prop)
        cssText += `${prop}:${val};`
      }
      ;(target as HTMLElement).style.cssText = cssText

      if (source instanceof SVGElement && target instanceof SVGElement) {
        const src = source as SVGElement
        const tgt = target as SVGElement
        for (let i = 0; i < src.attributes.length; i++) {
          const attr = src.attributes[i]
          if (!tgt.hasAttribute(attr.name)) {
            tgt.setAttribute(attr.name, attr.value)
          }
        }
      }
    }

    // Hide live UI controls so they don't appear in the exported image.
    const liveExcluded = Array.from(
      document.querySelectorAll(
        ".react-flow__controls, .react-flow__minimap, .react-flow__panel, .controls-panel-exclude",
      ),
    ) as HTMLElement[]
    const originalVisibility = liveExcluded.map((el) => el.style.visibility || "")
    liveExcluded.forEach((el) => (el.style.visibility = "hidden"))

    const clone = root.cloneNode(true) as Element
    const srcElems = Array.from(root.querySelectorAll("*"))
    const dstElems = Array.from(clone.querySelectorAll("*"))
    inlineStyles(root, clone)
    for (let i = 0; i < srcElems.length; i++) {
      try {
        inlineStyles(srcElems[i], dstElems[i])
      } catch (e) {
        // ignore
      }
    }

    const unwanted = clone.querySelectorAll(
      ".react-flow__controls, .react-flow__minimap, .react-flow__panel, .controls-panel-exclude",
    )
    unwanted.forEach((n) => n.parentElement?.removeChild(n))

    const wrapper = document.createElement("div")
    wrapper.style.position = "fixed"
    wrapper.style.left = "-9999px"
    wrapper.style.top = "0"
    wrapper.style.zIndex = "99999"
    wrapper.appendChild(clone)
    document.body.appendChild(wrapper)

    const rect = (root as HTMLElement).getBoundingClientRect()
    const width = Math.ceil(rect.width)
    const height = Math.ceil(rect.height)

    try {
      const dataUrl = await toPng(clone as HTMLElement, { width, height, pixelRatio: 2, cacheBust: true })
      downloadImage(dataUrl)
    } catch (err) {
      console.error("Export failed, falling back to direct capture", err)
      try {
        const fallback = await toPng(root as HTMLElement, { width, height, pixelRatio: 2, cacheBust: true })
        downloadImage(fallback)
      } catch (err2) {
        console.error("Fallback export failed", err2)
      }
    } finally {
      document.body.removeChild(wrapper)
      // restore visibility of any live controls we hid
      try {
        liveExcluded.forEach((el, i) => {
          el.style.visibility = originalVisibility[i] || ""
        })
      } catch (e) {
        // ignore
      }
    }
  }

  const isDark = theme === "dark"

  return (
    <Panel
      position="top-right"
      className={`controls-panel-exclude flex flex-col gap-2 rounded-2xl p-3 shadow-xl backdrop-blur-sm ${isDark ? "bg-slate-800/90" : "bg-white/90"}`}
    >
      <button
        onClick={onToggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark ? "text-amber-400 hover:bg-slate-700" : "text-slate-700 hover:bg-amber-50 hover:text-amber-600"
        }`}
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <div className={`my-1 border-t ${isDark ? "border-slate-700" : "border-slate-200"}`} />
      <button
        onClick={() => zoomIn({ duration: 300 })}
        title="Zoom In"
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark
            ? "text-slate-300 hover:bg-slate-700 hover:text-blue-400"
            : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
        }`}
      >
        <ZoomIn size={20} />
      </button>
      <button
        onClick={() => zoomOut({ duration: 300 })}
        title="Zoom Out"
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark
            ? "text-slate-300 hover:bg-slate-700 hover:text-blue-400"
            : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
        }`}
      >
        <ZoomOut size={20} />
      </button>
      <button
        onClick={() => fitView({ duration: 300 })}
        title="Fit View"
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark
            ? "text-slate-300 hover:bg-slate-700 hover:text-blue-400"
            : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
        }`}
      >
        <Maximize2 size={20} />
      </button>
      <div className={`my-1 border-t ${isDark ? "border-slate-700" : "border-slate-200"}`} />
      <button
        onClick={onClear}
        title="Clear"
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark ? "text-red-400 hover:bg-red-950/50" : "text-red-500 hover:bg-red-50"
        }`}
      >
        <Trash2 size={20} />
      </button>
      <div className={`my-1 border-t ${isDark ? "border-slate-700" : "border-slate-200"}`} />
      <button
        onClick={handleDownload}
        title="Download as PNG"
        className={`rounded-xl p-3 transition-all hover:shadow-md active:scale-95 ${
          isDark
            ? "text-slate-300 hover:bg-slate-700 hover:text-emerald-400"
            : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
        }`}
      >
        <Download size={20} />
      </button>
    </Panel>
  )
}

export default Controls
