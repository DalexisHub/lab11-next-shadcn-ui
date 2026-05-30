"use client"

import { useMemo, useState } from "react"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  EyeIcon,
  PencilIcon,
  SaveIcon,
  Trash2Icon,
} from "lucide-react"

import { ProjectForm, type ProjectInput } from "@/components/ProjectForm"
import { TasksTable, type DashboardTask } from "@/components/TasksTable"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Project = {
  id: number
  name: string
  description: string
  status: "Planificado" | "En progreso" | "En revisión" | "Completado"
  progress: number
  teamMembers: number
  category: string
  priority: string
}

type Member = {
  userId: number
  role: string
  name: string
  email: string
  position: string
  birthdate: string
  phone: string
  projectId: number
  isActive: boolean
}

type Settings = {
  organization: string
  email: string
  notifications: boolean
  autoArchive: boolean
  weeklyReportDay: string
}

const initialProjects: Project[] = [
  {
    id: 1,
    name: "E-commerce Platform",
    description: "Plataforma de comercio electrónico con Next.js",
    status: "En progreso",
    progress: 65,
    teamMembers: 5,
    category: "web",
    priority: "Alta",
  },
  {
    id: 2,
    name: "Mobile App",
    description: "Aplicación móvil con React Native",
    status: "En revisión",
    progress: 90,
    teamMembers: 3,
    category: "mobile",
    priority: "Media",
  },
  {
    id: 3,
    name: "API Gateway",
    description: "Microservicios con Node.js",
    status: "En progreso",
    progress: 45,
    teamMembers: 6,
    category: "web",
    priority: "Urgente",
  },
]

const initialMembers: Member[] = [
  {
    userId: 1,
    role: "admin",
    name: "María García",
    email: "maria@example.com",
    position: "Frontend Developer",
    birthdate: "1996-04-12",
    phone: "555-0101",
    projectId: 1,
    isActive: true,
  },
  {
    userId: 2,
    role: "developer",
    name: "Juan Pérez",
    email: "juan@example.com",
    position: "Backend Developer",
    birthdate: "1994-09-21",
    phone: "555-0102",
    projectId: 3,
    isActive: true,
  },
  {
    userId: 3,
    role: "designer",
    name: "Ana López",
    email: "ana@example.com",
    position: "UI/UX Designer",
    birthdate: "1998-02-18",
    phone: "555-0103",
    projectId: 2,
    isActive: false,
  },
]

const initialTasks: DashboardTask[] = [
  {
    id: 1,
    description: "Implementar autenticación",
    projectId: 1,
    status: "En progreso",
    priority: "Alta",
    userId: 1,
    dateline: "2026-06-15",
  },
  {
    id: 2,
    description: "Diseñar pantalla de perfil",
    projectId: 2,
    status: "Pendiente",
    priority: "Media",
    userId: 3,
    dateline: "2026-06-20",
  },
  {
    id: 3,
    description: "Configurar CI/CD",
    projectId: 3,
    status: "Completado",
    priority: "Alta",
    userId: 2,
    dateline: "2026-06-10",
  },
  {
    id: 4,
    description: "Optimizar queries SQL",
    projectId: 1,
    status: "En progreso",
    priority: "Urgente",
    userId: 2,
    dateline: "2026-06-12",
  },
  {
    id: 5,
    description: "Documentar API endpoints",
    projectId: 3,
    status: "Pendiente",
    priority: "Baja",
    userId: 1,
    dateline: "2026-06-25",
  },
]

const emptyMember: Omit<Member, "userId"> = {
  role: "",
  name: "",
  email: "",
  position: "",
  birthdate: "",
  phone: "",
  projectId: 1,
  isActive: true,
}

const emptyTask: Omit<DashboardTask, "id"> = {
  description: "",
  projectId: 1,
  status: "Pendiente",
  priority: "Media",
  userId: 1,
  dateline: "",
}

const formatDate = (date: Date) => date.toISOString().slice(0, 10)

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [tasks, setTasks] = useState<DashboardTask[]>(initialTasks)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [memberForm, setMemberForm] = useState<Omit<Member, "userId">>(emptyMember)
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null)
  const [taskForm, setTaskForm] = useState<Omit<DashboardTask, "id">>(emptyTask)
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [memberAlert, setMemberAlert] = useState("")
  const [taskAlert, setTaskAlert] = useState("")
  const [settingsAlert, setSettingsAlert] = useState("")
  const [savingMember, setSavingMember] = useState(false)
  const [savingTask, setSavingTask] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [taskPage, setTaskPage] = useState(1)
  const [settings, setSettings] = useState<Settings>({
    organization: "Aula DAWA",
    email: "admin@example.com",
    notifications: true,
    autoArchive: false,
    weeklyReportDay: "viernes",
  })

  const metrics = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.status === "Completado")
    const activeMembers = members.filter((member) => member.isActive)
    const averageProgress =
      projects.reduce((sum, project) => sum + project.progress, 0) /
      Math.max(projects.length, 1)

    return {
      totalProjects: projects.length,
      completedTasks: completedTasks.length,
      activeMembers: activeMembers.length,
      averageProgress: Math.round(averageProgress),
    }
  }, [members, projects, tasks])

  const projectById = new Map(projects.map((project) => [project.id, project]))

  const addProject = (projectInput: ProjectInput) => {
    setProjects((currentProjects) => [
      ...currentProjects,
      {
        id: Date.now(),
        name: projectInput.name,
        description: projectInput.description || "Proyecto sin descripción",
        status: "Planificado",
        progress: 0,
        teamMembers: projectInput.teamMembers,
        category: projectInput.category,
        priority: projectInput.priority,
      },
    ])
  }

  const deleteProject = (projectId: number) => {
    setProjects((currentProjects) =>
      currentProjects.filter((project) => project.id !== projectId)
    )
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.projectId !== projectId)
    )
    setMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.projectId === projectId ? { ...member, projectId: 1 } : member
      )
    )
  }

  const resetMemberForm = () => {
    setMemberForm({ ...emptyMember, projectId: projects[0]?.id ?? 1 })
    setEditingMemberId(null)
    setMemberAlert("")
  }

  const saveMember = (event: React.FormEvent) => {
    event.preventDefault()
    if (!memberForm.name || !memberForm.email || !memberForm.role) {
      setMemberAlert("Completa nombre, email y rol para guardar el miembro.")
      return
    }

    setSavingMember(true)
    setTimeout(() => {
      if (editingMemberId) {
        setMembers((currentMembers) =>
          currentMembers.map((member) =>
            member.userId === editingMemberId
              ? { ...memberForm, userId: editingMemberId }
              : member
          )
        )
      } else {
        setMembers((currentMembers) => [
          ...currentMembers,
          { ...memberForm, userId: Date.now() },
        ])
      }
      setSavingMember(false)
      resetMemberForm()
    }, 700)
  }

  const editMember = (member: Member) => {
    setMemberForm({
      role: member.role,
      name: member.name,
      email: member.email,
      position: member.position,
      birthdate: member.birthdate,
      phone: member.phone,
      projectId: member.projectId,
      isActive: member.isActive,
    })
    setEditingMemberId(member.userId)
    setMemberAlert("")
  }

  const deleteMember = (userId: number) => {
    setMembers((currentMembers) =>
      currentMembers.filter((member) => member.userId !== userId)
    )
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.userId === userId ? { ...task, userId: members[0]?.userId ?? 1 } : task
      )
    )
  }

  const resetTaskForm = () => {
    setTaskForm({
      ...emptyTask,
      projectId: projects[0]?.id ?? 1,
      userId: members[0]?.userId ?? 1,
    })
    setEditingTaskId(null)
    setTaskAlert("")
  }

  const saveTask = (event: React.FormEvent) => {
    event.preventDefault()
    if (!taskForm.description || !taskForm.projectId || !taskForm.userId) {
      setTaskAlert("Completa descripción, proyecto y responsable.")
      return
    }
    if (!taskForm.dateline) {
      setTaskAlert("Selecciona una fecha límite en el calendario.")
      return
    }

    setSavingTask(true)
    setTimeout(() => {
      if (editingTaskId) {
        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task.id === editingTaskId ? { ...taskForm, id: editingTaskId } : task
          )
        )
      } else {
        setTasks((currentTasks) => [...currentTasks, { ...taskForm, id: Date.now() }])
        setTaskPage(Math.ceil((tasks.length + 1) / 3))
      }
      setSavingTask(false)
      resetTaskForm()
    }, 700)
  }

  const editTask = (task: DashboardTask) => {
    setTaskForm({
      description: task.description,
      projectId: task.projectId,
      status: task.status,
      priority: task.priority,
      userId: task.userId,
      dateline: task.dateline,
    })
    setEditingTaskId(task.id)
    setTaskAlert("")
  }

  const deleteTask = (taskId: number) => {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
  }

  const toggleTaskComplete = (taskId: number) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === "Completado" ? "Pendiente" : "Completado",
            }
          : task
      )
    )
  }

  const saveSettings = (event: React.FormEvent) => {
    event.preventDefault()
    if (!settings.organization || !settings.email.includes("@")) {
      setSettingsAlert("Ingresa una organización y un email válido.")
      return
    }

    setSavingSettings(true)
    setTimeout(() => {
      setSavingSettings(false)
      setSettingsAlert("Configuración simulada guardada correctamente.")
    }, 700)
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#ecfeff_0%,#eef2ff_55%,#f8fafc_100%)] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-slate-900">
            Dashboard de Proyectos
          </h1>
          <p className="text-slate-600">
            Gestiona tus proyectos y tareas con shadcn/ui
          </p>
          <div className="pt-4">
            <ProjectForm onCreate={addProject} />
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="flex h-auto flex-wrap justify-start">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="projects">Proyectos</TabsTrigger>
            <TabsTrigger value="team">Equipo</TabsTrigger>
            <TabsTrigger value="tasks">Tareas</TabsTrigger>
            <TabsTrigger value="settings">Configuración</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatCard title="Total Proyectos" value={metrics.totalProjects} detail="Datos en memoria" />
              <StatCard title="Tareas Completadas" value={metrics.completedTasks} detail={`${tasks.length} tareas registradas`} />
              <StatCard title="Progreso Promedio" value={`${metrics.averageProgress}%`} detail="Promedio de proyectos" />
              <StatCard title="Miembros Activos" value={metrics.activeMembers} detail={`${members.length} miembros totales`} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
                <CardDescription>
                  Últimas actualizaciones calculadas desde los datos actuales
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.slice(0, 4).map((task) => (
                    <div key={task.id} className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback>
                          {members.find((member) => member.userId === task.userId)?.name[0] ?? "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-none">
                          {task.description}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {projectById.get(task.projectId)?.name} · {task.status}
                        </p>
                      </div>
                      <Badge variant={task.priority === "Urgente" ? "destructive" : "secondary"}>
                        {task.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        <CardDescription>{project.description}</CardDescription>
                      </div>
                      <Badge variant={project.status === "Completado" ? "default" : "outline"}>
                        {project.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Progreso</span>
                          <span className="font-medium">{project.progress}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{project.teamMembers} miembros</span>
                        <span>{project.priority}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedProject(project)}
                        >
                          <EyeIcon />
                          Ver detalles
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteProject(project.id)}
                        >
                          <Trash2Icon />
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="team" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{editingMemberId ? "Editar miembro" : "Nuevo miembro"}</CardTitle>
                <CardDescription>
                  Campos: userId, role, name, email, position, birthdate, phone,
                  projectId, isActive
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveMember} className="grid gap-4 lg:grid-cols-[1fr_280px]">
                  <div className="grid gap-4 md:grid-cols-2">
                    {memberAlert && (
                      <Alert variant="destructive" className="md:col-span-2">
                        <AlertCircleIcon />
                        <AlertTitle>Validación</AlertTitle>
                        <AlertDescription>{memberAlert}</AlertDescription>
                      </Alert>
                    )}
                    <Field label="Nombre">
                      <Input value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} />
                    </Field>
                    <Field label="Email">
                      <Input value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
                    </Field>
                    <Field label="Rol">
                      <Select value={memberForm.role} onValueChange={(value) => setMemberForm({ ...memberForm, role: value ?? "" })}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Selecciona rol" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="developer">Developer</SelectItem>
                          <SelectItem value="designer">Designer</SelectItem>
                          <SelectItem value="qa">QA</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Cargo">
                      <Input value={memberForm.position} onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })} />
                    </Field>
                    <Field label="Teléfono">
                      <Input value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                    </Field>
                    <Field label="Proyecto">
                      <Select value={String(memberForm.projectId)} onValueChange={(value) => setMemberForm({ ...memberForm, projectId: Number(value) })}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Selecciona proyecto" /></SelectTrigger>
                        <SelectContent>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={String(project.id)}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <label className="flex items-center gap-3 text-sm font-medium">
                      <Switch checked={memberForm.isActive} onCheckedChange={(checked) => setMemberForm({ ...memberForm, isActive: checked })} />
                      Miembro activo
                    </label>
                    <div className="flex gap-2 md:col-span-2">
                      <Button type="submit" disabled={savingMember}>
                        {savingMember ? <Spinner data-icon="inline-start" /> : <SaveIcon />}
                        Guardar miembro
                      </Button>
                      {editingMemberId && (
                        <Button type="button" variant="outline" onClick={resetMemberForm}>
                          Cancelar edición
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Fecha de nacimiento</Label>
                    <Calendar
                      mode="single"
                      selected={memberForm.birthdate ? new Date(memberForm.birthdate) : undefined}
                      onSelect={(date) => date && setMemberForm({ ...memberForm, birthdate: formatDate(date) })}
                      className="mt-2 rounded-lg border bg-background"
                    />
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Miembros del Equipo</CardTitle>
                <CardDescription>CRUD de miembros del equipo</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarFallback>
                            {member.name.split(" ").map((part) => part[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{member.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {member.position} · {member.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {projectById.get(member.projectId)?.name} · {member.phone}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={member.isActive ? "default" : "secondary"}>
                          {member.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => editMember(member)}>
                          <PencilIcon />
                          Editar
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteMember(member.userId)}>
                          <Trash2Icon />
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{editingTaskId ? "Editar tarea" : "Nueva tarea"}</CardTitle>
                <CardDescription>
                  Campos: description, projectId, status, priority, userId, dateline
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveTask} className="grid gap-4 lg:grid-cols-[1fr_280px]">
                  <div className="grid gap-4 md:grid-cols-2">
                    {taskAlert && (
                      <Alert variant="destructive" className="md:col-span-2">
                        <AlertCircleIcon />
                        <AlertTitle>Validación</AlertTitle>
                        <AlertDescription>{taskAlert}</AlertDescription>
                      </Alert>
                    )}
                    <Field label="Descripción">
                      <Input value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
                    </Field>
                    <Field label="Proyecto">
                      <Select value={String(taskForm.projectId)} onValueChange={(value) => setTaskForm({ ...taskForm, projectId: Number(value) })}>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Proyecto" /></SelectTrigger>
                        <SelectContent>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={String(project.id)}>
                              {project.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Estado">
                      <Select value={taskForm.status} onValueChange={(value) => setTaskForm({ ...taskForm, status: (value ?? "Pendiente") as DashboardTask["status"] })}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pendiente">Pendiente</SelectItem>
                          <SelectItem value="En progreso">En progreso</SelectItem>
                          <SelectItem value="Completado">Completado</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Prioridad">
                      <Select value={taskForm.priority} onValueChange={(value) => setTaskForm({ ...taskForm, priority: (value ?? "Media") as DashboardTask["priority"] })}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Baja">Baja</SelectItem>
                          <SelectItem value="Media">Media</SelectItem>
                          <SelectItem value="Alta">Alta</SelectItem>
                          <SelectItem value="Urgente">Urgente</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Responsable">
                      <Select value={String(taskForm.userId)} onValueChange={(value) => setTaskForm({ ...taskForm, userId: Number(value) })}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {members.map((member) => (
                            <SelectItem key={member.userId} value={String(member.userId)}>
                              {member.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <div className="flex gap-2 md:col-span-2">
                      <Button type="submit" disabled={savingTask}>
                        {savingTask ? <Spinner data-icon="inline-start" /> : <SaveIcon />}
                        Guardar tarea
                      </Button>
                      {editingTaskId && (
                        <Button type="button" variant="outline" onClick={resetTaskForm}>
                          Cancelar edición
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Fecha límite</Label>
                    <Calendar
                      mode="single"
                      selected={taskForm.dateline ? new Date(taskForm.dateline) : undefined}
                      onSelect={(date) => date && setTaskForm({ ...taskForm, dateline: formatDate(date) })}
                      className="mt-2 rounded-lg border bg-background"
                    />
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gestión de Tareas</CardTitle>
                <CardDescription>
                  Administra todas las tareas de tus proyectos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TasksTable
                  tasks={tasks}
                  projects={projects}
                  members={members}
                  page={taskPage}
                  pageSize={3}
                  onPageChange={setTaskPage}
                  onToggleComplete={toggleTaskComplete}
                  onEdit={editTask}
                  onDelete={deleteTask}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Configuración</CardTitle>
                <CardDescription>
                  Formulario de configuración simulado
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveSettings} className="grid max-w-2xl gap-4">
                  {settingsAlert && (
                    <Alert variant={settingsAlert.includes("correctamente") ? "default" : "destructive"}>
                      {settingsAlert.includes("correctamente") ? <CheckCircle2Icon /> : <AlertCircleIcon />}
                      <AlertTitle>Configuración</AlertTitle>
                      <AlertDescription>{settingsAlert}</AlertDescription>
                    </Alert>
                  )}
                  <Field label="Organización">
                    <Input value={settings.organization} onChange={(e) => setSettings({ ...settings, organization: e.target.value })} />
                  </Field>
                  <Field label="Email administrativo">
                    <Input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                  </Field>
                  <Field label="Día del reporte semanal">
                    <Select value={settings.weeklyReportDay} onValueChange={(value) => setSettings({ ...settings, weeklyReportDay: value ?? "viernes" })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lunes">Lunes</SelectItem>
                        <SelectItem value="miércoles">Miércoles</SelectItem>
                        <SelectItem value="viernes">Viernes</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <label className="flex items-center gap-3 text-sm font-medium">
                    <Switch checked={settings.notifications} onCheckedChange={(checked) => setSettings({ ...settings, notifications: checked })} />
                    Notificaciones activas
                  </label>
                  <label className="flex items-center gap-3 text-sm font-medium">
                    <Switch checked={settings.autoArchive} onCheckedChange={(checked) => setSettings({ ...settings, autoArchive: checked })} />
                    Archivar proyectos completados automáticamente
                  </label>
                  <Button type="submit" disabled={savingSettings}>
                    {savingSettings ? <Spinner data-icon="inline-start" /> : <SaveIcon />}
                    Guardar configuración
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedProject?.name}</DialogTitle>
            <DialogDescription>{selectedProject?.description}</DialogDescription>
          </DialogHeader>
          {selectedProject && (
            <div className="grid gap-3 text-sm">
              <p><strong>Estado:</strong> {selectedProject.status}</p>
              <p><strong>Progreso:</strong> {selectedProject.progress}%</p>
              <p><strong>Equipo:</strong> {selectedProject.teamMembers} miembros</p>
              <p><strong>Categoría:</strong> {selectedProject.category}</p>
              <p><strong>Prioridad:</strong> {selectedProject.priority}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({
  title,
  value,
  detail,
}: {
  title: string
  value: string | number
  detail: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <CheckCircle2Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}
