"use client"

import { PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type DashboardTask = {
  id: number
  description: string
  projectId: number
  status: "Pendiente" | "En progreso" | "Completado"
  priority: "Baja" | "Media" | "Alta" | "Urgente"
  userId: number
  dateline: string
}

type TasksTableProps = {
  tasks: DashboardTask[]
  projects: { id: number; name: string }[]
  members: { userId: number; name: string }[]
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onToggleComplete: (taskId: number) => void
  onEdit: (task: DashboardTask) => void
  onDelete: (taskId: number) => void
}

const statusVariant = (status: string) => {
  switch (status) {
    case "Completado":
      return "default"
    case "En progreso":
      return "secondary"
    case "Pendiente":
      return "outline"
    default:
      return "outline"
  }
}

const priorityVariant = (priority: string) => {
  switch (priority) {
    case "Urgente":
      return "destructive"
    case "Alta":
      return "default"
    case "Media":
      return "secondary"
    case "Baja":
      return "outline"
    default:
      return "outline"
  }
}

export function TasksTable({
  tasks,
  projects,
  members,
  page,
  pageSize,
  onPageChange,
  onToggleComplete,
  onEdit,
  onDelete,
}: TasksTableProps) {
  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize))
  const firstIndex = (page - 1) * pageSize
  const visibleTasks = tasks.slice(firstIndex, firstIndex + pageSize)
  const projectById = new Map(projects.map((project) => [project.id, project]))
  const memberById = new Map(members.map((member) => [member.userId, member]))

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-card">
        <Table>
          <TableCaption>Lista de todas las tareas del proyecto</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <span className="sr-only">Completada</span>
              </TableHead>
              <TableHead>Tarea</TableHead>
              <TableHead>Proyecto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Prioridad</TableHead>
              <TableHead>Asignado a</TableHead>
              <TableHead>Fecha límite</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleTasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell>
                  <Checkbox
                    checked={task.status === "Completado"}
                    onCheckedChange={() => onToggleComplete(task.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  {task.description}
                </TableCell>
                <TableCell>{projectById.get(task.projectId)?.name}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(task.status)}>
                    {task.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={priorityVariant(task.priority)}>
                    {task.priority}
                  </Badge>
                </TableCell>
                <TableCell>{memberById.get(task.userId)?.name}</TableCell>
                <TableCell>{task.dateline}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(task)}>
                      <PencilIcon />
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(task.id)}
                    >
                      <Trash2Icon />
                      Eliminar
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              text="Anterior"
              onClick={(event) => {
                event.preventDefault()
                onPageChange(Math.max(1, page - 1))
              }}
            />
          </PaginationItem>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (pageNumber) => (
              <PaginationItem key={pageNumber}>
                <PaginationLink
                  href="#"
                  isActive={pageNumber === page}
                  onClick={(event) => {
                    event.preventDefault()
                    onPageChange(pageNumber)
                  }}
                >
                  {pageNumber}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          <PaginationItem>
            <PaginationNext
              href="#"
              text="Siguiente"
              onClick={(event) => {
                event.preventDefault()
                onPageChange(Math.min(totalPages, page + 1))
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
