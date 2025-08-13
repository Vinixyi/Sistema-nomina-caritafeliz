"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import {
  getEmpleados,
  createEmpleado,
  updateEmpleado,
  deleteEmpleado,
  getDepartamentos,
  getPuestos
} from "../../app/back/supabasefunction"

// ---- Algoritmo de validación de cédula ----
const validarCedula = (cedula: string): boolean => {
  const cleaned = cedula.replace(/-/g, "")
  if (!/^\d{11}$/.test(cleaned)) return false

  const multipliers = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1]
  let sum = 0

  for (let i = 0; i < cleaned.length; i++) {
    let product = parseInt(cleaned[i]) * multipliers[i]
    if (product >= 10) product = Math.floor(product / 10) + (product % 10)
    sum += product
  }

  return sum % 10 === 0
}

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
  }

  type Puesto = {
    id_puesto: number
    nombre: string
    salario_minimo: number
    salario_maximo: number
  }

  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [departamentos, setDepartamentos] = useState<Departamento[]>([])
  const [puestos, setPuestos] = useState<Puesto[]>([])

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // Formulario nuevo
  const [cedula, setCedula] = useState("")
  const [nombre, setNombre] = useState("")
  const [idDepartamento, setIdDepartamento] = useState("")
  const [idPuesto, setIdPuesto] = useState("")
  const [salario, setSalario] = useState("")
  const [rangoSalario, setRangoSalario] = useState<{min: number, max: number} | null>(null)

  // Formulario editar
  const [editId, setEditId] = useState<number | null>(null)
  const [editCedula, setEditCedula] = useState("")
  const [editNombre, setEditNombre] = useState("")
  const [editIdDepartamento, setEditIdDepartamento] = useState("")
  const [editIdPuesto, setEditIdPuesto] = useState("")
  const [editSalario, setEditSalario] = useState("")
  const [editRangoSalario, setEditRangoSalario] = useState<{min: number, max: number} | null>(null)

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
    if (!validarCedula(cedula)) {
      alert("La cédula no es válida")
      return
    }

    const puestoSeleccionado = puestos.find((p) => p.id_puesto === Number(idPuesto))
    if (puestoSeleccionado) {
      const sal = Number(salario)
      if (sal < puestoSeleccionado.salario_minimo || sal > puestoSeleccionado.salario_maximo) {
        alert(`El salario debe estar entre ${puestoSeleccionado.salario_minimo} y ${puestoSeleccionado.salario_maximo}`)
        return
      }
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
      setRangoSalario(null)
    } catch (error) {
      alert("Error guardando empleado")
      console.error(error)
    }
  }

  const openEditModal = (empleado: Empleado) => {
    setEditId(empleado.id_empleado)
    setEditCedula(empleado.cedula)
    setEditNombre(empleado.nombre)
    setEditIdDepartamento(empleado.id_departamento.toString())
    setEditIdPuesto(empleado.id_puesto.toString())
    setEditSalario(empleado.salario_mensual.toString())

    const puestoSel = puestos.find((p) => p.id_puesto === empleado.id_puesto)
    setEditRangoSalario(puestoSel ? {min: puestoSel.salario_minimo, max: puestoSel.salario_maximo} : null)

    setIsEditDialogOpen(true)
  }

  const handleUpdate = async () => {
    if (!editId || !editCedula || !editNombre || !editIdDepartamento || !editIdPuesto || !editSalario) {
      alert("Por favor completa todos los campos")
      return
    }
    if (!validarCedula(editCedula)) {
      alert("La cédula no es válida")
      return
    }

    const puestoSeleccionado = puestos.find((p) => p.id_puesto === Number(editIdPuesto))
    if (puestoSeleccionado) {
      const sal = Number(editSalario)
      if (sal < puestoSeleccionado.salario_minimo || sal > puestoSeleccionado.salario_maximo) {
        alert(`El salario debe estar entre ${puestoSeleccionado.salario_minimo} y ${puestoSeleccionado.salario_maximo}`)
        return
      }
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
      setEditRangoSalario(null)
    } catch (error) {
      alert("Error actualizando empleado")
      console.error(error)
    }
  }

  const handleDelete = async (id: number) => {
  // Confirmación antes de eliminar
  if (!window.confirm('¿Estás seguro de que deseas eliminar este empleado?')) {
    return
  }

  try {
    // Llamar a la función deleteEmpleado
    const result = await deleteEmpleado(id)
    
    // Si llegamos aquí, la eliminación fue exitosa
    setEmpleados(prev => prev.filter(e => e.id_empleado !== id))
    
    // Opcional: Mostrar mensaje de éxito
    alert('Empleado eliminado correctamente')
  } catch (error) {
    console.error('Error al eliminar empleado:', error)
    
    // Mostrar mensaje de error al usuario
    alert(`Error al eliminar empleado: ${error instanceof Error ? error.message : 'Error desconocido'}`)
  }
}
  return (
    <div className="p-6 space-y-6">
      {/* Buscador */}
      <div className="flex items-center gap-2">
        <Search className="h-5 w-5" />
        <Input
          placeholder="Buscar por nombre, cédula o departamento"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Nuevo empleado
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo empleado</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Label>Cédula</Label>
              <Input value={cedula} onChange={(e) => setCedula(e.target.value)} />
              <Label>Nombre</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
              <Label>Departamento</Label>
              <Select value={idDepartamento} onValueChange={setIdDepartamento}>
                <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
                <SelectContent>
                  {departamentos.map(dep => (
                    <SelectItem key={dep.id_departamento} value={dep.id_departamento.toString()}>
                      {dep.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Puesto</Label>
              <Select value={idPuesto} onValueChange={(val) => {
                setIdPuesto(val)
                const puestoSel = puestos.find(p => p.id_puesto === Number(val))
                setRangoSalario(puestoSel ? {min: puestoSel.salario_minimo, max: puestoSel.salario_maximo} : null)
              }}>
                <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
                <SelectContent>
                  {puestos.map(p => (
                    <SelectItem key={p.id_puesto} value={p.id_puesto.toString()}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {rangoSalario && (
                <p className="text-sm text-gray-500">
                  Rango permitido: {rangoSalario.min} - {rangoSalario.max}
                </p>
              )}
              <Label>Salario mensual</Label>
              <Input type="number" value={salario} onChange={(e) => setSalario(e.target.value)} />
              <Button onClick={handleSave}>Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de empleados</CardTitle>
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
              {filteredEmployees.map(emp => (
                <TableRow key={emp.id_empleado}>
                  <TableCell>{emp.cedula}</TableCell>
                  <TableCell>{emp.nombre}</TableCell>
                  <TableCell>{emp.departamento}</TableCell>
                  <TableCell>{emp.puesto}</TableCell>
                  <TableCell>{emp.salario_mensual}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button size="sm" onClick={() => openEditModal(emp)}><Edit /></Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(emp.id_empleado)}><Trash2 /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog editar */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar empleado</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Cédula</Label>
            <Input value={editCedula} onChange={(e) => setEditCedula(e.target.value)} />
            <Label>Nombre</Label>
            <Input value={editNombre} onChange={(e) => setEditNombre(e.target.value)} />
            <Label>Departamento</Label>
            <Select value={editIdDepartamento} onValueChange={setEditIdDepartamento}>
              <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
              <SelectContent>
                {departamentos.map(dep => (
                  <SelectItem key={dep.id_departamento} value={dep.id_departamento.toString()}>
                    {dep.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label>Puesto</Label>
            <Select value={editIdPuesto} onValueChange={(val) => {
              setEditIdPuesto(val)
              const puestoSel = puestos.find(p => p.id_puesto === Number(val))
              setEditRangoSalario(puestoSel ? {min: puestoSel.salario_minimo, max: puestoSel.salario_maximo} : null)
            }}>
              <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
              <SelectContent>
                {puestos.map(p => (
                  <SelectItem key={p.id_puesto} value={p.id_puesto.toString()}>
                    {p.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {editRangoSalario && (
              <p className="text-sm text-gray-500">
                Rango permitido: {editRangoSalario.min} - {editRangoSalario.max}
              </p>
            )}
            <Label>Salario mensual</Label>
            <Input type="number" value={editSalario} onChange={(e) => setEditSalario(e.target.value)} />
            <Button onClick={handleUpdate}>Actualizar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
