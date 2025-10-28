import { type Edge, type Node, Position } from "reactflow"

const nodeWidth = 180
const nodeHeight = 60
const horizontalSpacing = 200
const verticalSpacing = 120



function calculateTreeWidth(nodeId: string, edges: Edge[]): number {
  const children = edges.filter((e) => e.source === nodeId)

  if (children.length === 0) {
    return 1
  }

  let totalWidth = 0
  children.forEach((child) => {
    totalWidth += calculateTreeWidth(child.target, edges)
  })

  return Math.max(1, totalWidth)
}

function positionNode(
  nodeId: string,
  x: number,
  y: number,
  edges: Edge[],
  positions: Map<string, { x: number; y: number }>,
): number {
  positions.set(nodeId, { x, y })

  const children = edges.filter((e) => e.source === nodeId)

  if (children.length === 0) {
    return nodeWidth
  }

  const childWidths = children.map((child) => calculateTreeWidth(child.target, edges))
  const totalWidth = childWidths.reduce((sum, w) => sum + w, 0)

  let currentX = x - ((totalWidth - 1) * horizontalSpacing) / 2

  children.forEach((child, index) => {
    const childWidth = childWidths[index]
    const childCenterOffset = ((childWidth - 1) * horizontalSpacing) / 2

    positionNode(child.target, currentX + childCenterOffset, y + verticalSpacing, edges, positions)

    currentX += childWidth * horizontalSpacing
  })

  return totalWidth * horizontalSpacing
}

export const getLayoutedElements = (nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } => {
  if (nodes.length === 0) {
    return { nodes: [], edges: [] }
  }

  const targetIds = new Set(edges.map((e) => e.target))
  const rootNode = nodes.find((n) => !targetIds.has(n.id))

  if (!rootNode) {
    return { nodes, edges }
  }

  const positions = new Map<string, { x: number; y: number }>()
  positionNode(rootNode.id, 0, 0, edges, positions)

  const layoutedNodes = nodes.map((node) => ({
    ...node,
    position: positions.get(node.id) || { x: 0, y: 0 },
    sourcePosition: Position.Bottom,
    targetPosition: Position.Top,
    style: {
      ...node.style,
      width: nodeWidth,
      height: nodeHeight,
    },
  }))

  return { nodes: layoutedNodes, edges }
}
