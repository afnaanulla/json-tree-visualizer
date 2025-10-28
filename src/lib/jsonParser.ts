import type { Edge, Node } from "reactflow"

export interface NodeData {
  label: string
  path: string
  type: "object" | "array" | "primitive" | "key"
}

export const nodeColors = {
  object: "bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-300",
  array: "bg-gradient-to-br from-teal-50 to-teal-100 border-teal-300",
  primitive: "bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300",
  key: "bg-gradient-to-br from-rose-50 to-rose-100 border-rose-300",
}

let nodeId = 0

const generateNodesAndEdges = (
  data: any,
  path: string,
  parentId: string | null = null,
  parentKey: string | null = null,
): { nodes: Node<NodeData>[]; edges: Edge[] } => {
  const nodes: Node<NodeData>[] = []
  const edges: Edge[] = []
  const currentId = `node-${nodeId++}`

  let label = parentKey || (Array.isArray(data) ? "[]" : "{}")

  if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    if (parentKey === null) {
      const keys = Object.keys(data)
      if (keys.length === 1) {
        const rootKey = keys[0]
        const rootValue = data[rootKey]
        return generateNodesAndEdges(rootValue, `$.${rootKey}`, null, rootKey)
      } else {
        label = "$"
      }
    }
    nodes.push({
      id: currentId,
      type: "custom",
      data: { label, path, type: "object" },
      position: { x: 0, y: 0 },
    })
    if (parentId) {
      edges.push({
        id: `edge-${parentId}-${currentId}`,
        source: parentId,
        target: currentId,
      })
    }

    Object.entries(data).forEach(([key, value]) => {
      const childPath = `${path}.${key}`
      const { nodes: childNodes, edges: childEdges } = generateNodesAndEdges(value, childPath, currentId, key)
      nodes.push(...childNodes)
      edges.push(...childEdges)
    })
  } else if (Array.isArray(data)) {
    nodes.push({
      id: currentId,
      type: "custom",
      data: { label, path, type: "array" },
      position: { x: 0, y: 0 },
    })

    if (parentId) {
      edges.push({
        id: `edge-${parentId}-${currentId}`,
        source: parentId,
        target: currentId,
      })
    }

    data.forEach((item, index) => {
      const childPath = `${path}[${index}]`
      const { nodes: childNodes, edges: childEdges } = generateNodesAndEdges(item, childPath, currentId, String(index))
      nodes.push(...childNodes)
      edges.push(...childEdges)
    })
  } else {
    nodes.push({
      id: currentId,
      type: "custom",
      data: { label: parentKey || "value", path, type: "key" },
      position: { x: 0, y: 0 },
    })

    if (parentId) {
      edges.push({
        id: `edge-${parentId}-${currentId}`,
        source: parentId,
        target: currentId,
      })
    }

    const valueNodeId = `node-${nodeId++}`
    let valueStr = String(data)
    if (typeof data === "string") valueStr = `"${valueStr}"`
    if (data === null) valueStr = "null"

    nodes.push({
      id: valueNodeId,
      type: "custom",
      data: { label: valueStr, path, type: "primitive" },
      position: { x: 0, y: 0 },
    })

    edges.push({
      id: `edge-${currentId}-${valueNodeId}`,
      source: currentId,
      target: valueNodeId,
    })
  }

  return { nodes, edges }
}

export const parseJsonToFlow = (jsonString: string): { nodes: Node<NodeData>[]; edges: Edge[] } => {
  nodeId = 0
  let data
  try {
    data = JSON.parse(jsonString)
  } catch (error) {
    throw new Error("Invalid JSON format")
  }
  return generateNodesAndEdges(data, "$", null, null)
}
