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
import { Briefcase, Plus, Search, Edit, Trash2, AlertTriangle, DollarSign } from "lucide-react"
import { getPuestos, createPuesto, updatePuesto, deletePuesto } from "../../app/back/supabasefunction"

type Puesto = {
  id_puesto: number
  nombre: string
  nivel_riesgo: string
  salario_minimo: number
  salario_maximo: number
}

export function PositionsSection() {
  const [puestos, setPuestos] = useState<Puesto[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  // Nuevo Puesto
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [nombre, setNombre] = useState("")
  const [nivelRiesgo, setNivelRiesgo] = useState("")
  const [salarioMinimo, setSalarioMinimo] = useState("")
  const [salarioMaximo, setSalarioMaximo] = useState("")

  // Editar Puesto
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editPuesto, setEditPuesto] = useState<Puesto | null>(null)
  const [editNombre, setEditNombre] = useState("")
  const [editNivelRiesgo, setEditNivelRiesgo] = useState("")
  const [editSalarioMinimo, setEditSalarioMinimo] = useState("")
  const [editSalarioMaximo, setEditSalarioMaximo] = useState("")

  useEffect(() => {
    async function fetchPuestos() {
      try {
        const data = await getPuestos()
        setPuestos(data)
      } catch (error) {
        console.error("Error cargando puestos:", error)
      }
    }
    fetchPuestos()
  }, [])

  const filteredPuestos = puestos.filter(
    (puesto) =>
      puesto.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      puesto.nivel_riesgo.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Crear nuevo puesto
  const handleSave = async () => {
    try {
      if (!nombre || !nivelRiesgo || !salarioMinimo || !salarioMaximo) {
        alert("Por favor completa todos los campos")
        return
      }

      const min = Number(salarioMinimo)
      const max = Number(salarioMaximo)

      if (isNaN(min) || isNaN(max) || min <= 0 || max <= 0) {
        alert("Los salarios deben ser números positivos")
        return
      }

      if (min >= max) {
        alert("El salario mínimo debe ser menor que el salario máximo")
        return
      }

      const nuevo = await createPuesto({
        nombre,
        nivel_riesgo: nivelRiesgo,
        salario_minimo: min,
        salario_maximo: max,
      })

      setPuestos((prev) => [...prev, nuevo])
      setIsDialogOpen(false)
      setNombre("")
      setNivelRiesgo("")
      setSalarioMinimo("")
      setSalarioMaximo("")
    } catch (error) {
      console.error("Error guardando puesto:", error)
      alert("Error guardando puesto, revisa la consola")
    }
  }

  // Abrir modal edición y cargar datos
  const handleEditOpen = (puesto: Puesto) => {
    setEditPuesto(puesto)
    setEditNombre(puesto.nombre)
    setEditNivelRiesgo(puesto.nivel_riesgo)
    setEditSalarioMinimo(puesto.salario_minimo.toString())
    setEditSalarioMaximo(puesto.salario_maximo.toString())
    setIsEditOpen(true)
  }

  // Guardar cambios edición
  const handleUpdate = async () => {
    if (!editPuesto) return
    if (!editNombre || !editNivelRiesgo || !editSalarioMinimo || !editSalarioMaximo) {
      alert("Completa todos los campos para actualizar")
      return
    }

    const min = Number(editSalarioMinimo)
    const max = Number(editSalarioMaximo)

    if (isNaN(min) || isNaN(max) || min <= 0 || max <= 0) {
      alert("Los salarios deben ser números positivos")
      return
    }

    if (min >= max) {
      alert("El salario mínimo debe ser menor que el salario máximo")
      return
    }

    try {
      const actualizado = await updatePuesto(editPuesto.id_puesto, {
        nombre: editNombre,
        nivel_riesgo: editNivelRiesgo,
        salario_minimo: min,
        salario_maximo: max,
      })
      setPuestos((prev) =>
        prev.map((p) => (p.id_puesto === editPuesto.id_puesto ? actualizado : p)),
      )
      setIsEditOpen(false)
      setEditPuesto(null)
    } catch (error) {
      console.error("Error actualizando puesto:", error)
      alert("Error actualizando puesto, revisa la consola")
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deletePuesto(id)
      setPuestos((prev) => prev.filter((p) => p.id_puesto !== id))
    } catch (error) {
      console.error("Error eliminando puesto:", error)
      alert("Error eliminando puesto, revisa la consola")
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case "alto":
        return "bg-red-100 text-red-800 border-red-200"
      case "medio":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "bajo":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header y nuevo puesto */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Briefcase className="w-8 h-8 text-purple-600" />
            <span>Gestión de Puestos</span>
          </h1>
          <p className="text-muted-foreground">Administra los puestos de trabajo y sus características</p>
        </div>

        {/* Nuevo Puesto */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Puesto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Puesto</DialogTitle>
              <DialogDescription>Define las características del nuevo puesto de trabajo</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Puesto</Label>
                <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nivelRiesgo">Nivel de Riesgo</Label>
                <Select value={nivelRiesgo} onValueChange={setNivelRiesgo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar nivel de riesgo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bajo">Bajo</SelectItem>
                    <SelectItem value="medio">Medio</SelectItem>
                    <SelectItem value="alto">Alto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salarioMinimo">Salario Mínimo</Label>
                  <Input
                    id="salarioMinimo"
                    type="number"
                    min="1"
                    value={salarioMinimo}
                    onChange={(e) => setSalarioMinimo(e.target.value)}
                    placeholder="70000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salarioMaximo">Salario Máximo</Label>
                  <Input
                    id="salarioMaximo"
                    type="number"
                    min="1"
                    value={salarioMaximo}
                    onChange={(e) => setSalarioMaximo(e.target.value)}
                    placeholder="100000"
                  />
                </div>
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
      </div>

      {/* Modal edición */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Puesto</DialogTitle>
            <DialogDescription>Modifica los datos del puesto de trabajo</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editNombre">Nombre del Puesto</Label>
              <Input
                id="editNombre"
                value={editNombre}
                onChange={(e) => setEditNombre(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editNivelRiesgo">Nivel de Riesgo</Label>
              <Select value={editNivelRiesgo} onValueChange={setEditNivelRiesgo}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar nivel de riesgo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bajo">Bajo</SelectItem>
                  <SelectItem value="medio">Medio</SelectItem>
                  <SelectItem value="alto">Alto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editSalarioMinimo">Salario Mínimo</Label>
                <Input
                  id="editSalarioMinimo"
                  type="number"
                  min="1"
                  value={editSalarioMinimo}
                  onChange={(e) => setEditSalarioMinimo(e.target.value)}
                  placeholder="70000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editSalarioMaximo">Salario Máximo</Label>
                <Input
                  id="editSalarioMaximo"
                  type="number"
                  min="1"
                  value={editSalarioMaximo}
                  onChange={(e) => setEditSalarioMaximo(e.target.value)}
                  placeholder="100000"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button className="flex-1" onClick={handleUpdate}>
                Guardar Cambios
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditOpen(false)
                  setEditPuesto(null)
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buscar Puestos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar por nombre o nivel de riesgo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Positions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPuestos.map((puesto) => (
          <Card key={puesto.id_puesto} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5 text-purple-600" />
                  <span>{puesto.nombre}</span>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Nivel de Riesgo:</span>
                <Badge className={getRiskColor(puesto.nivel_riesgo)}>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {puesto.nivel_riesgo}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Rango Salarial:</span>
                  <DollarSign className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-sm font-mono">
                  ${puesto.salario_minimo.toLocaleString()} - ${puesto.salario_maximo.toLocaleString()}
                </div>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => handleEditOpen(puesto)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:text-red-700 bg-transparent"
                  onClick={() => handleDelete(puesto.id_puesto)}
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
          <CardTitle>Resumen de Puestos</CardTitle>
          <CardDescription>{filteredPuestos.length} puestos encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Puesto</TableHead>
                <TableHead>Nivel de Riesgo</TableHead>
                <TableHead>Salario Mínimo</TableHead>
                <TableHead>Salario Máximo</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPuestos.map((puesto) => (
                <TableRow key={puesto.id_puesto}>
                  <TableCell className="font-medium">{puesto.nombre}</TableCell>
                  <TableCell>
                    <Badge className={getRiskColor(puesto.nivel_riesgo)}>{puesto.nivel_riesgo}</Badge>
                  </TableCell>
                  <TableCell className="font-mono">${puesto.salario_minimo.toLocaleString()}</TableCell>
                  <TableCell className="font-mono">${puesto.salario_maximo.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditOpen(puesto)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 bg-transparent"
                        onClick={() => handleDelete(puesto.id_puesto)}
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
