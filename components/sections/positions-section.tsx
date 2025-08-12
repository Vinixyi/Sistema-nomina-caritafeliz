"use client"

import { useState } from "react"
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

// Mock data
const positions = [
  {
    id: 1,
    nombre: "Desarrollador Senior",
    nivelRiesgo: "Bajo",
    salarioMinimo: 70000,
    salarioMaximo: 100000,
    empleados: 8,
  },
  {
    id: 2,
    nombre: "Gerente de Proyecto",
    nivelRiesgo: "Medio",
    salarioMinimo: 80000,
    salarioMaximo: 120000,
    empleados: 5,
  },
  {
    id: 3,
    nombre: "Contador",
    nivelRiesgo: "Bajo",
    salarioMinimo: 60000,
    salarioMaximo: 85000,
    empleados: 3,
  },
  {
    id: 4,
    nombre: "Técnico de Mantenimiento",
    nivelRiesgo: "Alto",
    salarioMinimo: 45000,
    salarioMaximo: 65000,
    empleados: 6,
  },
]

const getRiskColor = (risk: string) => {
  switch (risk) {
    case "Alto":
      return "bg-red-100 text-red-800 border-red-200"
    case "Medio":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    case "Bajo":
      return "bg-green-100 text-green-800 border-green-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

export function PositionsSection() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredPositions = positions.filter(
    (position) =>
      position.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      position.nivelRiesgo.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Briefcase className="w-8 h-8 text-purple-600" />
            <span>Gestión de Puestos</span>
          </h1>
          <p className="text-muted-foreground">Administra los puestos de trabajo y sus características</p>
        </div>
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
                <Input id="nombre" placeholder="Desarrollador Senior" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="riesgo">Nivel de Riesgo</Label>
                <Select>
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
                  <Label htmlFor="salarioMin">Salario Mínimo</Label>
                  <Input id="salarioMin" type="number" placeholder="70000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salarioMax">Salario Máximo</Label>
                  <Input id="salarioMax" type="number" placeholder="100000" />
                </div>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => setIsDialogOpen(false)}>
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
        {filteredPositions.map((position) => (
          <Card key={position.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5 text-purple-600" />
                  <span>{position.nombre}</span>
                </span>
                <Badge variant="secondary">{position.empleados} empleados</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Nivel de Riesgo:</span>
                <Badge className={getRiskColor(position.nivelRiesgo)}>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {position.nivelRiesgo}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Rango Salarial:</span>
                  <DollarSign className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-sm font-mono">
                  ${position.salarioMinimo.toLocaleString()} - ${position.salarioMaximo.toLocaleString()}
                </div>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 bg-transparent">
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
          <CardDescription>{filteredPositions.length} puestos encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Puesto</TableHead>
                <TableHead>Nivel de Riesgo</TableHead>
                <TableHead>Salario Mínimo</TableHead>
                <TableHead>Salario Máximo</TableHead>
                <TableHead>Empleados</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPositions.map((position) => (
                <TableRow key={position.id}>
                  <TableCell className="font-medium">{position.nombre}</TableCell>
                  <TableCell>
                    <Badge className={getRiskColor(position.nivelRiesgo)}>{position.nivelRiesgo}</Badge>
                  </TableCell>
                  <TableCell className="font-mono">${position.salarioMinimo.toLocaleString()}</TableCell>
                  <TableCell className="font-mono">${position.salarioMaximo.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{position.empleados}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 bg-transparent">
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
