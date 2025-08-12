"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
import { TrendingDown, Plus, Search, Edit, Trash2, CheckCircle, XCircle } from "lucide-react"

import {
  getTiposDeducciones,
  createTipoDeduccion,
  updateTipoDeduccion,
  deleteTipoDeduccion,
} from "../../app/back/supabasefunction" // Ajusta la ruta según corresponda

export function DeductionTypesSection() {
  type TipoDeduccion = {
    id_deduccion: number
    nombre: string
    depende_salario: boolean
    estado: "Activo" | "Inactivo"
  }

  const [tiposDeducciones, setTiposDeducciones] = useState<TipoDeduccion[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // Form Nuevo
  const [nombre, setNombre] = useState("")
  const [dependeSalario, setDependeSalario] = useState(false)
  const [estado, setEstado] = useState(true)

  // Form Editar
  const [editId, setEditId] = useState<number | null>(null)
  const [editNombre, setEditNombre] = useState("")
  const [editDependeSalario, setEditDependeSalario] = useState(false)
  const [editEstado, setEditEstado] = useState(true)

  // Carga inicial
  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getTiposDeducciones()
        setTiposDeducciones(data)
      } catch (error) {
        console.error("Error cargando tipos de deducciones:", error)
      }
    }
    fetchData()
  }, [])

  // Filtrado
  const filteredTipos = tiposDeducciones.filter(
    (t) =>
      t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.estado.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Crear nuevo
  const handleCreate = async () => {
    if (!nombre.trim()) {
      alert("El nombre es obligatorio")
      return
    }
    try {
      const nuevo = await createTipoDeduccion({
        nombre,
        depende_salario: dependeSalario,
        estado: estado ? "Activo" : "Inactivo",
      })
      setTiposDeducciones((prev) => [...prev, nuevo])
      setIsNewDialogOpen(false)
      setNombre("")
      setDependeSalario(false)
      setEstado(true)
    } catch (error) {
      alert("Error creando tipo de deducción")
      console.error(error)
    }
  }

  // Abrir modal editar y cargar datos
  const openEditModal = (tipo: TipoDeduccion) => {
    setEditId(tipo.id_deduccion)
    setEditNombre(tipo.nombre)
    setEditDependeSalario(tipo.depende_salario)
    setEditEstado(tipo.estado === "Activo")
    setIsEditDialogOpen(true)
  }

  // Actualizar
  const handleUpdate = async () => {
    if (!editId) return
    if (!editNombre.trim()) {
      alert("El nombre es obligatorio")
      return
    }
    try {
      const actualizado = await updateTipoDeduccion(editId, {
        nombre: editNombre,
        depende_salario: editDependeSalario,
        estado: editEstado ? "Activo" : "Inactivo",
      })
      setTiposDeducciones((prev) =>
        prev.map((t) => (t.id_deduccion === editId ? actualizado : t))
      )
      setIsEditDialogOpen(false)
      setEditId(null)
      setEditNombre("")
      setEditDependeSalario(false)
      setEditEstado(true)
    } catch (error) {
      alert("Error actualizando tipo de deducción")
      console.error(error)
    }
  }

  // Eliminar
  const handleDelete = async (id: number) => {
    if (!confirm("¿Seguro que quieres eliminar este tipo de deducción?")) return
    try {
      await deleteTipoDeduccion(id)
      setTiposDeducciones((prev) => prev.filter((t) => t.id_deduccion !== id))
    } catch (error) {
      alert("Error eliminando tipo de deducción")
      console.error(error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <TrendingDown className="w-8 h-8 text-red-600" />
            <span>Tipos de Deducciones</span>
          </h1>
          <p className="text-muted-foreground">Gestiona los diferentes tipos de deducciones del sistema</p>
        </div>

        {/* Modal Nuevo */}
        <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-red-600 hover:bg-red-700">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Tipo de Deducción
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Tipo de Deducción</DialogTitle>
              <DialogDescription>Define un nuevo tipo de deducción para el sistema</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombreNuevo">Nombre del Tipo de Deducción</Label>
                <Input
                  id="nombreNuevo"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Seguro Social"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="dependeSalarioNuevo"
                  checked={dependeSalario}
                  onCheckedChange={setDependeSalario}
                />
                <Label htmlFor="dependeSalarioNuevo">Depende del Salario</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="estadoNuevo"
                  checked={estado}
                  onCheckedChange={setEstado}
                />
                <Label htmlFor="estadoNuevo">Estado Activo</Label>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={handleCreate}>
                  Guardar
                </Button>
                <Button variant="outline" onClick={() => setIsNewDialogOpen(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal Editar */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Tipo de Deducción</DialogTitle>
              <DialogDescription>Modifica la información del tipo de deducción</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombreEdit">Nombre del Tipo de Deducción</Label>
                <Input
                  id="nombreEdit"
                  value={editNombre}
                  onChange={(e) => setEditNombre(e.target.value)}
                  placeholder="Seguro Social"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="dependeSalarioEdit"
                  checked={editDependeSalario}
                  onCheckedChange={setEditDependeSalario}
                />
                <Label htmlFor="dependeSalarioEdit">Depende del Salario</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="estadoEdit"
                  checked={editEstado}
                  onCheckedChange={setEditEstado}
                />
                <Label htmlFor="estadoEdit">Estado Activo</Label>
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
          <CardTitle className="text-lg">Buscar Tipos de Deducciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por nombre o estado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTipos.map((tipo) => (
          <Card key={tipo.id_deduccion} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                  <span>{tipo.nombre}</span>
                </span>
                <Badge
                  variant={tipo.estado === "Activo" ? "default" : "secondary"}
                  className={tipo.estado === "Activo" ? "bg-green-100 text-green-800" : ""}
                >
                  {tipo.estado === "Activo" ? (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  ) : (
                    <XCircle className="w-3 h-3 mr-1" />
                  )}
                  {tipo.estado}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Depende del Salario:</span>
                <Badge variant={tipo.depende_salario ? "default" : "outline"}>
                  {tipo.depende_salario ? "Sí" : "No"}
                </Badge>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => openEditModal(tipo)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:text-red-700 bg-transparent"
                  onClick={() => handleDelete(tipo.id_deduccion)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabla resumen */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen de Tipos de Deducciones</CardTitle>
          <CardDescription>{filteredTipos.length} tipos de deducciones encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Depende del Salario</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTipos.map((tipo) => (
                <TableRow key={tipo.id_deduccion}>
                  <TableCell className="font-medium">{tipo.nombre}</TableCell>
                  <TableCell>
                    <Badge variant={tipo.depende_salario ? "default" : "outline"}>
                      {tipo.depende_salario ? "Sí" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={tipo.estado === "Activo" ? "default" : "secondary"}
                      className={tipo.estado === "Activo" ? "bg-green-100 text-green-800" : ""}
                    >
                      {tipo.estado === "Activo" ? (
                        <CheckCircle className="w-3 h-3 mr-1" />
                      ) : (
                        <XCircle className="w-3 h-3 mr-1" />
                      )}
                      {tipo.estado}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(tipo)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 bg-transparent"
                        onClick={() => handleDelete(tipo.id_deduccion)}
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
