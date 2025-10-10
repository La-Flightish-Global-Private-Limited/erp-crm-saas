import { 
  getWorkflows, 
  executeWorkflow, 
  evaluateConditions, 
  type Workflow, 
  type WorkflowTrigger 
} from "./workflows"

class WorkflowEngine {
  private static instance: WorkflowEngine
  private isRunning = false

  static getInstance(): WorkflowEngine {
    if (!WorkflowEngine.instance) {
      WorkflowEngine.instance = new WorkflowEngine()
    }
    return WorkflowEngine.instance
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    console.log("Workflow Engine started")
  }

  stop() {
    this.isRunning = false
    console.log("Workflow Engine stopped")
  }

  async trigger(event: WorkflowTrigger, data: Record<string, any>, tenantId: string) {
    if (!this.isRunning) return

    const workflows = getWorkflows(tenantId).filter(w => 
      w.enabled && w.trigger === event
    )

    for (const workflow of workflows) {
      try {
        const conditionsMet = workflow.conditionGroups 
          ? this.evaluateConditionGroups(workflow.conditionGroups, data)
          : evaluateConditions(workflow.conditions, data)

        if (conditionsMet) {
          await executeWorkflow(workflow, data)
        }
      } catch (error) {
        console.error(`Workflow ${workflow.id} execution failed:`, error)
      }
    }
  }

  private evaluateConditionGroups(groups: any[], data: Record<string, any>): boolean {
    return groups.every(group => {
      const conditionResults = group.conditions.map((condition: any) => 
        this.evaluateCondition(condition, data)
      )
      return group.logic === "AND" 
        ? conditionResults.every(r => r)
        : conditionResults.some(r => r)
    })
  }

  private evaluateCondition(condition: any, data: Record<string, any>): boolean {
    const fieldValue = data[condition.field]
    const value = condition.value

    switch (condition.operator) {
      case "equals": return fieldValue === value
      case "contains": return String(fieldValue).includes(String(value))
      case "greater_than": return Number(fieldValue) > Number(value)
      case "less_than": return Number(fieldValue) < Number(value)
      default: return false
    }
  }
}

export const workflowEngine = WorkflowEngine.getInstance()

// Auto-start engine
if (typeof window !== "undefined") {
  workflowEngine.start()
}