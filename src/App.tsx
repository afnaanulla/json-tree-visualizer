import { useState, useCallback, useEffect } from "react"
import ReactFlow, {
  type Node,
  useNodesState,
  useEdgesState,
  Background,
  ReactFlowProvider,
  useReactFlow,
  ConnectionLineType,
} from "reactflow"
import "reactflow/dist/style.css"

import { parseJsonToFlow } from "./lib/jsonParser"
import { getLayoutedElements } from "./lib/layout"
import CustomNode from "./components/CustomNode"
import Controls from "./components/Controls"
import { ChevronLeft, ChevronRight } from "lucide-react"

const nodeTypes = { custom: CustomNode } as const

const sampleJson = `{
  "person": {
    "name": "Jane Smith",
    "age": 25,
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "zip": "10001"
    }
  }
}`

function AppContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [jsonString, setJsonString] = useState(sampleJson)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResult, setSearchResult] = useState<string | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [theme, setTheme] = useState<"light" | "dark">("light")

  const { fitView, setNodes: rfSetNodes } = useReactFlow()

  const handleVisualize = useCallback(() => {
    try {
      const { nodes: parsedNodes, edges: parsedEdges } = parseJsonToFlow(jsonString)
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(parsedNodes, parsedEdges)

      setNodes(layoutedNodes)
      setEdges(layoutedEdges)
      setError(null)
      setSearchResult(null)
      setSearchQuery("")

      setTimeout(() => fitView({ duration: 500 }), 100)
    } catch (err: any) {
      setError(err.message)
      setNodes([])
      setEdges([])
    }
  }, [jsonString, setNodes, setEdges, fitView])

  const handleSearch = useCallback(() => {
    if (!searchQuery) {
      setSearchResult(null)
      rfSetNodes((nds) =>
        nds.map((n) => ({
          ...n,
          data: { ...n.data, highlighted: false },
        })),
      )
      return
    }

    let matchedNode = null
    for (const node of nodes as Node<any>[]) {
      if (node.data.path === searchQuery) {
        matchedNode = node
        break
      }
    }

    if (matchedNode) {
      setSearchResult("Match found")
      rfSetNodes((nds) =>
        nds.map((n) => ({
          ...n,
          data: {
            ...n.data,
            highlighted: n.id === matchedNode?.id,
          },
        })),
      )
      fitView({ nodes: [{ id: matchedNode.id }], duration: 800, maxZoom: 1.2 })
    } else {
      setSearchResult("No match found")
      rfSetNodes((nds) =>
        nds.map((n) => ({
          ...n,
          data: { ...n.data, highlighted: false },
        })),
      )
    }
  }, [searchQuery, nodes, rfSetNodes, fitView])

  const handleClear = useCallback(() => {
    setNodes([])
    setEdges([])
    setJsonString(sampleJson)
    setError(null)
    setSearchQuery("")
    setSearchResult(null)
  }, [setNodes, setEdges])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"))
  }, [])

  useEffect(() => {
    handleVisualize()
  }, [])

  const isDark = theme === "dark"

  return (
    <div
      className={`flex h-screen w-screen ${isDark ? "bg-gradient-to-br from-slate-900 to-slate-800" : "bg-gradient-to-br from-slate-50 to-slate-100"}`}
    >
      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className={`fixed left-0 top-1/2 z-50 -translate-y-1/2 rounded-r-lg px-2 py-6 shadow-lg transition-all hover:shadow-xl ${
          isDark ? "bg-slate-800 hover:bg-slate-700" : "bg-white hover:bg-slate-50"
        }`}
        style={{ left: isSidebarOpen ? "400px" : "0px" }}
      >
        {isSidebarOpen ? (
          <ChevronLeft className={`h-5 w-5 ${isDark ? "text-slate-300" : "text-slate-600"}`} />
        ) : (
          <ChevronRight className={`h-5 w-5 ${isDark ? "text-slate-300" : "text-slate-600"}`} />
        )}
      </button>

      {/* Left Sidebar Panel */}
      <div
        className={`fixed left-0 top-0 h-full w-[400px] transform overflow-y-auto shadow-2xl transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isDark ? "border-r border-slate-700 bg-slate-900" : "border-r border-slate-200 bg-white"}`}
      >
        <div className="p-6">
          <div className="mb-6">
            <h1
              className={`bg-gradient-to-r ${isDark ? "from-blue-400 to-cyan-400" : "from-blue-600 to-cyan-600"} bg-clip-text text-3xl font-bold text-transparent`}
            >
              JSON Tree Visualizer
            </h1>
            <p className={`mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Visualize and explore your JSON data structure
            </p>
          </div>

          <div className="mb-6">
            <label
              htmlFor="json-input"
              className={`mb-2 block text-sm font-semibold ${isDark ? "text-slate-300" : "text-slate-700"}`}
            >
              JSON Input
            </label>
            <textarea
              id="json-input"
              value={jsonString}
              onChange={(e) => setJsonString(e.target.value)}
              className={`h-64 w-full rounded-xl border-2 p-4 font-mono text-sm shadow-inner transition-all focus:outline-none focus:ring-2 ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-slate-200 focus:border-blue-500 focus:bg-slate-800 focus:ring-blue-500/30"
                  : "border-slate-200 bg-slate-50 text-slate-800 focus:border-blue-400 focus:bg-white focus:ring-blue-100"
              }`}
              placeholder="Paste your JSON here..."
            />
            {error && (
              <div
                className={`mt-3 rounded-lg border p-3 text-sm ${isDark ? "border-red-800 bg-red-950/50 text-red-300" : "border-red-200 bg-red-50 text-red-700"}`}
              >
                <strong className="font-semibold">Error:</strong> {error}
              </div>
            )}
            <button
              onClick={handleVisualize}
              className={`mt-4 w-full rounded-xl px-6 py-3 font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] ${
                isDark ? "bg-gradient-to-r from-blue-500 to-cyan-500" : "bg-gradient-to-r from-blue-600 to-cyan-600"
              }`}
            >
              Visualize Tree
            </button>
          </div>

          <div className={`my-6 border-t ${isDark ? "border-slate-700" : "border-slate-200"}`} />

          <div>
            <label
              htmlFor="search-path"
              className={`mb-2 block text-sm font-semibold ${isDark ? "text-slate-300" : "text-slate-700"}`}
            >
              Search by JSON Path
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                id="search-path"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className={`flex-grow rounded-xl border-2 px-4 py-2 font-mono text-sm transition-all focus:outline-none focus:ring-2 ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-slate-200 focus:border-blue-500 focus:bg-slate-800 focus:ring-blue-500/30"
                    : "border-slate-200 bg-slate-50 text-slate-800 focus:border-blue-400 focus:bg-white focus:ring-blue-100"
                }`}
                placeholder="e.g., $.person.address.city"
              />
              <button
                onClick={handleSearch}
                className={`rounded-xl px-5 py-2 font-semibold text-white shadow-md transition-all hover:shadow-lg active:scale-95 ${
                  isDark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-700 hover:bg-slate-800"
                }`}
              >
                Search
              </button>
            </div>
            {searchResult && (
              <div
                className={`mt-3 rounded-lg border p-3 text-sm font-medium ${
                  searchResult === "Match found"
                    ? isDark
                      ? "border-emerald-800 bg-emerald-950/50 text-emerald-300"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : isDark
                      ? "border-amber-800 bg-amber-950/50 text-amber-300"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {searchResult}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel - React Flow Canvas */}
      <div
        className="relative flex-grow transition-all duration-300"
        style={{
          marginLeft: isSidebarOpen ? "400px" : "0px",
          width: isSidebarOpen ? "calc(100% - 400px)" : "100%",
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          className={
            isDark ? "bg-gradient-to-br from-slate-900 to-slate-800" : "bg-gradient-to-br from-slate-50 to-blue-50"
          }
          defaultEdgeOptions={{
            style: { stroke: isDark ? "#64748b" : "#94a3b8", strokeWidth: 2 },
            type: "smoothstep",
          }}
        >
          <Background color={isDark ? "#475569" : "#cbd5e1"} gap={20} size={1} />
          <Controls onClear={handleClear} theme={theme} onToggleTheme={toggleTheme} />
        </ReactFlow>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppContent />
    </ReactFlowProvider>
  )
}
