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
import { Building2, Plus, Search, Edit, Trash2, MapPin, User } from "lucide-react"

import {
  getDepartamentos,
  createDepartamento,
  updateDepartamento,
  deleteDepartamento,
} from "../../app/back/supabasefunction"

type Departamento = {
  id_departamento: number
  nombre: string
  ubicacion_fisica: string
  responsable_area: string
}

export function DepartmentsSection() {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Formulario
  const [nombre, setNombre] = useState("")
  const [ubicacionFisica, setUbicacionFisica] = useState("")
  const [responsableArea, setResponsableArea] = useState("")
  const [editId, setEditId] = useState<number | null>(null) // id para editar o null si es nuevo

  useEffect(() => {
    async function loadDepartamentos() {
      try {
        const data = await getDepartamentos()
        setDepartamentos(data)
      } catch (error) {
        console.error("Error cargando departamentos:", error)
      }
    }
    loadDepartamentos()
  }, [])

  const filteredDepartments = departamentos.filter(
    (dept) =>
      dept.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.ubicacion_fisica.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.responsable_area.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const openEditDialog = (dept: Departamento) => {
    setEditId(dept.id_departamento)
    setNombre(dept.nombre)
    setUbicacionFisica(dept.ubicacion_fisica)
    setResponsableArea(dept.responsable_area)
    setIsDialogOpen(true)
  }

  const resetForm = () => {
    setEditId(null)
    setNombre("")
    setUbicacionFisica("")
    setResponsableArea("")
  }

  const handleSave = async () => {
    // Validar que los campos no estén vacíos
    if (!nombre.trim() || !ubicacionFisica.trim() || !responsableArea.trim()) {
      alert("Por favor, completa todos los campos")
      return
    }
    try {
      if (editId === null) {
        // Crear nuevo departamento
        const nuevoDept = await createDepartamento({
          nombre,
          ubicacion_fisica: ubicacionFisica,
          responsable_area: responsableArea,
        })
        setDepartamentos((prev) => [...prev, nuevoDept])
      } else {
        // Actualizar departamento existente
        const actualizado = await updateDepartamento(editId, {
          nombre,
          ubicacion_fisica: ubicacionFisica,
          responsable_area: responsableArea,
        })
        setDepartamentos((prev) =>
          prev.map((d) => (d.id_departamento === editId ? actualizado : d)),
        )
      }
      setIsDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error guardando departamento:", error)
      alert("Error al guardar departamento. Revisa la consola para más detalles.")
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteDepartamento(id)
      setDepartamentos((prev) => prev.filter((d) => d.id_departamento !== id))
    } catch (error) {
      console.error("Error eliminando departamento:", error)
      alert("Error al eliminar departamento. Revisa la consola para más detalles.")
    }
  }

  // Cuando se cierra el modal se resetea el formulario
  const onDialogClose = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Building2 className="w-8 h-8 text-green-600" />
            <span>Gestión de Departamentos</span>
          </h1>
          <p className="text-muted-foreground">Administra los departamentos de la organización</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                resetForm()
                setIsDialogOpen(true)
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Departamento
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editId === null ? "Agregar Nuevo Departamento" : "Editar Departamento"}</DialogTitle>
              <DialogDescription>
                {editId === null
                  ? "Completa la información del nuevo departamento"
                  : "Modifica la información del departamento"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Departamento</Label>
                <Input
                  id="nombre"
                  placeholder="Desarrollo"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ubicacion">Ubicación Física</Label>
                <Input
                  id="ubicacion"
                  placeholder="Edificio A - Piso 3"
                  value={ubicacionFisica}
                  onChange={(e) => setUbicacionFisica(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="responsable">Responsable de Área</Label>
                <Input
                  id="responsable"
                  placeholder="Ana Martínez"
                  value={responsableArea}
                  onChange={(e) => setResponsableArea(e.target.value)}
                />
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={handleSave}>
                  Guardar
                </Button>
                <Button variant="outline" onClick={onDialogClose}>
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
          <CardTitle className="text-lg">Buscar Departamentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por nombre, ubicación o responsable..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDepartments.map((department) => (
          <Card key={department.id_departamento} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Building2 className="w-5 h-5 text-green-600" />
                  <span>{department.nombre}</span>
                </span>
                <Badge variant="secondary">-- empleados</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{department.ubicacion_fisica}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span>{department.responsable_area}</span>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => openEditDialog(department)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:text-red-700 bg-transparent"
                  onClick={() => handleDelete(department.id_departamento)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen de Departamentos</CardTitle>
          <CardDescription>{filteredDepartments.length} departamentos encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Departamento</TableHead>
                <TableHead>Ubicación</TableHead>
                <TableHead>Responsable</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDepartments.map((department) => (
                <TableRow key={department.id_departamento}>
                  <TableCell className="font-medium">{department.nombre}</TableCell>
                  <TableCell>{department.ubicacion_fisica}</TableCell>
                  <TableCell>{department.responsable_area}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(department)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 bg-transparent"
                        onClick={() => handleDelete(department.id_departamento)}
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
