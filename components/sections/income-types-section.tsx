"use client"

import { useState } from "react"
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
import { TrendingUp, Plus, Search, Edit, Trash2, CheckCircle, XCircle } from "lucide-react"

// Mock data
const incomeTypes = [
  {
    id: 1,
    nombre: "Salario Base",
    dependeSalario: true,
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "Horas Extra",
    dependeSalario: true,
    estado: "Activo",
  },
  {
    id: 3,
    nombre: "Bonificación",
    dependeSalario: false,
    estado: "Activo",
  },
  {
    id: 4,
    nombre: "Comisiones",
    dependeSalario: false,
    estado: "Activo",
  },
  {
    id: 5,
    nombre: "Aguinaldo",
    dependeSalario: true,
    estado: "Inactivo",
  },
]

export function IncomeTypesSection() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredIncomeTypes = incomeTypes.filter(
    (type) =>
      type.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.estado.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <TrendingUp className="w-8 h-8 text-green-600" />
            <span>Tipos de Ingresos</span>
          </h1>
          <p className="text-muted-foreground">Gestiona los diferentes tipos de ingresos del sistema</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Tipo de Ingreso
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Tipo de Ingreso</DialogTitle>
              <DialogDescription>Define un nuevo tipo de ingreso para el sistema</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Tipo de Ingreso</Label>
                <Input id="nombre" placeholder="Salario Base" />
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="dependeSalario" />
                <Label htmlFor="dependeSalario">Depende del Salario</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="estado" defaultChecked />
                <Label htmlFor="estado">Estado Activo</Label>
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
          <CardTitle className="text-lg">Buscar Tipos de Ingresos</CardTitle>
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

      {/* Income Types Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIncomeTypes.map((incomeType) => (
          <Card key={incomeType.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span>{incomeType.nombre}</span>
                </span>
                <Badge
                  variant={incomeType.estado === "Activo" ? "default" : "secondary"}
                  className={incomeType.estado === "Activo" ? "bg-green-100 text-green-800" : ""}
                >
                  {incomeType.estado === "Activo" ? (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  ) : (
                    <XCircle className="w-3 h-3 mr-1" />
                  )}
                  {incomeType.estado}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Depende del Salario:</span>
                <Badge variant={incomeType.dependeSalario ? "default" : "outline"}>
                  {incomeType.dependeSalario ? "Sí" : "No"}
                </Badge>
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
          <CardTitle>Resumen de Tipos de Ingresos</CardTitle>
          <CardDescription>{filteredIncomeTypes.length} tipos de ingresos encontrados</CardDescription>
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
              {filteredIncomeTypes.map((incomeType) => (
                <TableRow key={incomeType.id}>
                  <TableCell className="font-medium">{incomeType.nombre}</TableCell>
                  <TableCell>
                    <Badge variant={incomeType.dependeSalario ? "default" : "outline"}>
                      {incomeType.dependeSalario ? "Sí" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={incomeType.estado === "Activo" ? "default" : "secondary"}
                      className={incomeType.estado === "Activo" ? "bg-green-100 text-green-800" : ""}
                    >
                      {incomeType.estado === "Activo" ? (
                        <CheckCircle className="w-3 h-3 mr-1" />
                      ) : (
                        <XCircle className="w-3 h-3 mr-1" />
                      )}
                      {incomeType.estado}
                    </Badge>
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
