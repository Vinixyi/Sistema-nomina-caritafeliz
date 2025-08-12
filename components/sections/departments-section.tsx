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
import { Building2, Plus, Search, Edit, Trash2, MapPin, User } from "lucide-react"

// Mock data
const departments = [
  {
    id: 1,
    nombre: "Desarrollo",
    ubicacion: "Edificio A - Piso 3",
    responsable: "Ana Martínez",
    empleados: 15,
  },
  {
    id: 2,
    nombre: "Recursos Humanos",
    ubicacion: "Edificio B - Piso 1",
    responsable: "Carlos López",
    empleados: 8,
  },
  {
    id: 3,
    nombre: "Finanzas",
    ubicacion: "Edificio A - Piso 2",
    responsable: "María González",
    empleados: 12,
  },
  {
    id: 4,
    nombre: "Marketing",
    ubicacion: "Edificio C - Piso 1",
    responsable: "Luis Rodríguez",
    empleados: 10,
  },
]

export function DepartmentsSection() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.ubicacion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.responsable.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Departamento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Departamento</DialogTitle>
              <DialogDescription>Completa la información del nuevo departamento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Departamento</Label>
                <Input id="nombre" placeholder="Desarrollo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ubicacion">Ubicación Física</Label>
                <Input id="ubicacion" placeholder="Edificio A - Piso 3" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="responsable">Responsable de Área</Label>
                <Input id="responsable" placeholder="Ana Martínez" />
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
          <Card key={department.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <Building2 className="w-5 h-5 text-green-600" />
                  <span>{department.nombre}</span>
                </span>
                <Badge variant="secondary">{department.empleados} empleados</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{department.ubicacion}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span>{department.responsable}</span>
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
                <TableHead>Empleados</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDepartments.map((department) => (
                <TableRow key={department.id}>
                  <TableCell className="font-medium">{department.nombre}</TableCell>
                  <TableCell>{department.ubicacion}</TableCell>
                  <TableCell>{department.responsable}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{department.empleados}</Badge>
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
