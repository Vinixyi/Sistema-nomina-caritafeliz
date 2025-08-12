"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Plus, Search, Edit, Trash2, Eye } from "lucide-react"
import {
  getEmpleados,
  createEmpleado,
  updateEmpleado,
  deleteEmpleado,
} from "../../app/back/supabasefunction"
import { getDepartamentos } from "../../app/back/supabasefunction"
import { getPuestos } from "../../app/back/supabasefunction"

export function EmployeesSection() {
  type Empleado = {
    id_empleado: number
    cedula: string
    nombre: string
    id_departamento: number
    id_puesto: number
    salario_mensual: number
    id_nomina: number | null
    departamento?: string
    puesto?: string
  }

  type Departamento = {
    id_departamento: number
    nombre: string
    ubicacion_fisica: string
    responsable_area: string
  }

  type Puesto = {
    id_puesto: number
    nombre: string
    nivel_riesgo: string
    salario_minimo: number
    salario_maximo: number
  }

  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [departamentos, setDepartamentos] = useState<Departamento[]>([])
  const [puestos, setPuestos] = useState<Puesto[]>([])

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false) // para nuevo empleado
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false) // para editar empleado

  // Formulario nuevo
  const [cedula, setCedula] = useState("")
  const [nombre, setNombre] = useState("")
  const [idDepartamento, setIdDepartamento] = useState("")
  const [idPuesto, setIdPuesto] = useState("")
  const [salario, setSalario] = useState("")

  // Formulario editar
  const [editId, setEditId] = useState<number | null>(null)
  const [editCedula, setEditCedula] = useState("")
  const [editNombre, setEditNombre] = useState("")
  const [editIdDepartamento, setEditIdDepartamento] = useState("")
  const [editIdPuesto, setEditIdPuesto] = useState("")
  const [editSalario, setEditSalario] = useState("")

  useEffect(() => {
    async function fetchData() {
      try {
        const [empleadosData, departamentosData, puestosData] = await Promise.all([
          getEmpleados(),
          getDepartamentos(),
          getPuestos(),
        ])

        const enrichedEmpleados = empleadosData.map((e) => {
          const departamento = departamentosData.find((d) => d.id_departamento === e.id_departamento)
          const puesto = puestosData.find((p) => p.id_puesto === e.id_puesto)
          return {
            ...e,
            departamento: departamento?.nombre || "",
            puesto: puesto?.nombre || "",
          }
        })

        setEmpleados(enrichedEmpleados)
        setDepartamentos(departamentosData)
        setPuestos(puestosData)
      } catch (error) {
        console.error("Error cargando datos:", error)
      }
    }
    fetchData()
  }, [])

  const filteredEmployees = empleados.filter(
    (employee) =>
      employee.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.cedula?.includes(searchTerm) ||
      employee.departamento?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSave = async () => {
    if (!cedula || !nombre || !idDepartamento || !idPuesto || !salario) {
      alert("Por favor completa todos los campos")
      return
    }
    try {
      const nuevo = await createEmpleado({
        cedula,
        nombre,
        id_departamento: Number(idDepartamento),
        id_puesto: Number(idPuesto),
        salario_mensual: Number(salario),
        id_nomina: null,
      })

      const departamento = departamentos.find((d) => d.id_departamento === nuevo.id_departamento)
      const puesto = puestos.find((p) => p.id_puesto === nuevo.id_puesto)

      setEmpleados((prev) => [
        ...prev,
        {
          ...nuevo,
          departamento: departamento?.nombre || "",
          puesto: puesto?.nombre || "",
        },
      ])

      setIsDialogOpen(false)
      setCedula("")
      setNombre("")
      setIdDepartamento("")
      setIdPuesto("")
      setSalario("")
    } catch (error) {
      alert("Error guardando empleado")
      console.error(error)
    }
  }

  // Abrir modal editar y precargar datos
  const openEditModal = (empleado: Empleado) => {
    setEditId(empleado.id_empleado)
    setEditCedula(empleado.cedula)
    setEditNombre(empleado.nombre)
    setEditIdDepartamento(empleado.id_departamento.toString())
    setEditIdPuesto(empleado.id_puesto.toString())
    setEditSalario(empleado.salario_mensual.toString())
    setIsEditDialogOpen(true)
  }

  const handleUpdate = async () => {
    if (
      !editId ||
      !editCedula ||
      !editNombre ||
      !editIdDepartamento ||
      !editIdPuesto ||
      !editSalario
    ) {
      alert("Por favor completa todos los campos")
      return
    }
    try {
      const actualizado = await updateEmpleado(editId, {
        cedula: editCedula,
        nombre: editNombre,
        id_departamento: Number(editIdDepartamento),
        id_puesto: Number(editIdPuesto),
        salario_mensual: Number(editSalario),
        id_nomina: null,
      })

      const departamento = departamentos.find((d) => d.id_departamento === actualizado.id_departamento)
      const puesto = puestos.find((p) => p.id_puesto === actualizado.id_puesto)

      setEmpleados((prev) =>
        prev.map((e) =>
          e.id_empleado === editId
            ? {
                ...actualizado,
                departamento: departamento?.nombre || "",
                puesto: puesto?.nombre || "",
              }
            : e
        )
      )

      setIsEditDialogOpen(false)
      setEditId(null)
      setEditCedula("")
      setEditNombre("")
      setEditIdDepartamento("")
      setEditIdPuesto("")
      setEditSalario("")
    } catch (error) {
      alert("Error actualizando empleado")
      console.error(error)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteEmpleado(id)
      setEmpleados((prev) => prev.filter((e) => e.id_empleado !== id))
    } catch (error) {
      alert("Error eliminando empleado")
      console.error(error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header y botón Nuevo Empleado */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Users className="w-8 h-8 text-blue-600" />
            <span>Gestión de Empleados</span>
          </h1>
          <p className="text-muted-foreground">Administra la información de todos los empleados</p>
        </div>

        {/* Modal Nuevo Empleado */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Empleado
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Empleado</DialogTitle>
              <DialogDescription>Completa la información del nuevo empleado</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cedula">Cédula</Label>
                <Input id="cedula" value={cedula} onChange={(e) => setCedula(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre Completo</Label>
                <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Departamento</Label>
                <Select value={idDepartamento} onValueChange={setIdDepartamento}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar departamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {departamentos.map((d) => (
                      <SelectItem key={d.id_departamento} value={d.id_departamento.toString()}>
                        {d.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Puesto</Label>
                <Select value={idPuesto} onValueChange={setIdPuesto}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar puesto" />
                  </SelectTrigger>
                  <SelectContent>
                    {puestos.map((p) => (
                      <SelectItem key={p.id_puesto} value={p.id_puesto.toString()}>
                        {p.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="salario">Salario Mensual</Label>
                <Input
                  id="salario"
                  type="number"
                  value={salario}
                  onChange={(e) => setSalario(e.target.value)}
                />
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={handleSave}>
                  Guardar
                </Button>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal Editar Empleado */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Empleado</DialogTitle>
              <DialogDescription>Modifica la información del empleado</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editCedula">Cédula</Label>
                <Input
                  id="editCedula"
                  value={editCedula}
                  onChange={(e) => setEditCedula(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editNombre">Nombre Completo</Label>
                <Input
                  id="editNombre"
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Departamento</Label>
                <Select value={editIdDepartamento} onValueChange={setEditIdDepartamento}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar departamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {departamentos.map((d) => (
                      <SelectItem key={d.id_departamento} value={d.id_departamento.toString()}>
                        {d.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Puesto</Label>
                <Select value={editIdPuesto} onValueChange={setEditIdPuesto}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar puesto" />
                  </SelectTrigger>
                  <SelectContent>
                    {puestos.map((p) => (
                      <SelectItem key={p.id_puesto} value={p.id_puesto.toString()}>
                        {p.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editSalario">Salario Mensual</Label>
                <Input
                  id="editSalario"
                  type="number"
                  value={editSalario}
                  onChange={(e) => setEditSalario(e.target.value)}
                />
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={handleUpdate}>
                  Actualizar
                </Button>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buscar Empleados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por nombre, cédula o departamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>{filteredEmployees.length} empleados encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cédula</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Puesto</TableHead>
                <TableHead>Salario</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee) => (
                <TableRow key={employee.id_empleado}>
                  <TableCell>{employee.cedula}</TableCell>
                  <TableCell>{employee.nombre}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{employee.departamento}</Badge>
                  </TableCell>
                  <TableCell>{employee.puesto}</TableCell>
                  <TableCell>${employee.salario_mensual?.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => alert(`Ver detalles de ${employee.nombre}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(employee)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(employee.id_empleado)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
