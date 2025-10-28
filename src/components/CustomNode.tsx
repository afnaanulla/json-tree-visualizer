"use client"

import type React from "react"
import { memo } from "react"
import { Handle, Position, type NodeProps, useReactFlow } from "reactflow"
import { nodeColors } from "../lib/jsonParser"

interface NodeData {
  label: string
  path: string
  type: "object" | "array" | "primitive" | "key"
  highlighted?: boolean
}

const CustomNode: React.FC<NodeProps<NodeData>> = ({ data, isConnectable, id }) => {
  const { setNodes, getNode } = useReactFlow()
  const isDark =
    document.documentElement.classList.contains("dark") ||
    document.body.style.background?.includes("slate-900") ||
    window.matchMedia("(prefers-color-scheme: dark)").matches

  const colorClass = nodeColors[data.type] || "bg-slate-100"

  const handleCopyPath = () => {
    const node = getNode(id)
    if (!node) return

    const originalLabel = node.data.label
    navigator.clipboard.writeText(data.path)

    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, label: "Path Copied!" } }
        }
        return n
      }),
    )

    setTimeout(() => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id === id) {
            return { ...n, data: { ...n.data, label: originalLabel } }
          }
          return n
        }),
      )
    }, 1000)
  }

  const getDarkColorClass = (type: string) => {
    const darkColors: Record<string, string> = {
      object: "bg-gradient-to-br from-indigo-900/90 to-indigo-800/90 border-indigo-600",
      array: "bg-gradient-to-br from-teal-900/90 to-teal-800/90 border-teal-600",
      primitive: "bg-gradient-to-br from-orange-900/90 to-orange-800/90 border-orange-600",
      key: "bg-gradient-to-br from-rose-900/90 to-rose-800/90 border-rose-600",
    }
    return darkColors[type] || "bg-slate-800/80 border-slate-700"
  }

  const nodeClass = isDark ? getDarkColorClass(data.type) : colorClass

  const highlightClass = data.highlighted
    ? isDark
      ? "!border-4 !border-cyan-400 !shadow-[0_0_30px_rgba(34,211,238,0.8)] scale-110 animate-pulse"
      : "!border-4 !border-blue-500 !shadow-[0_0_30px_rgba(59,130,246,0.8)] scale-110 animate-pulse"
    : ""

  return (
    <div
      onClick={handleCopyPath}
      title={`Click to copy path: ${data.path}`}
      className={`json-node group relative cursor-pointer rounded-2xl border-2 px-6 py-4 shadow-lg transition-all duration-200 hover:shadow-2xl hover:scale-105 ${nodeClass} ${highlightClass}`}
      style={{
        minWidth: "180px",
        backdropFilter: "blur(10px)",
      }}
    >
      {/* Target handle (Top) */}
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
        className={`!h-3 !w-3 !rounded-full !border-2 !shadow-md transition-all group-hover:!scale-125 ${
          isDark ? "!border-slate-700 !bg-slate-400" : "!border-white !bg-slate-600"
        } ${data.highlighted ? "!scale-150" : ""}`}
      />

      {/* Node Content */}
      <div className="text-center">
        <div className={`break-words text-sm font-bold ${isDark ? "text-slate-100" : "text-slate-800"}`}>
          {data.label}
        </div>
        <div
          className={`mt-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100 ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Click to copy path
        </div>
      </div>

      {/* Source handle (Bottom) */}
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
        className={`!h-3 !w-3 !rounded-full !border-2 !shadow-md transition-all group-hover:!scale-125 ${
          isDark ? "!border-slate-700 !bg-slate-400" : "!border-white !bg-slate-600"
        } ${data.highlighted ? "!scale-150" : ""}`}
      />

      {/* Decorative corner accent */}
      <div
        className={`absolute right-2 top-2 h-2 w-2 rounded-full opacity-40 ${isDark ? "bg-slate-600" : "bg-white"}`}
      />
    </div>
  )
}

export default memo(CustomNode)
