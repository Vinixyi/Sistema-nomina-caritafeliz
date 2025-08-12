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
import { Receipt, Plus, Search, Edit, Trash2, TrendingUp, TrendingDown, Calendar } from "lucide-react"

// Mock data
const transactions = [
  {
    id: "TXN-001",
    empleadoId: 1,
    empleadoNombre: "Juan Pérez",
    tipo: "Ingreso",
    concepto: "Salario Base",
    fecha: "2024-01-15",
    monto: 85000,
    estado: "Procesado",
  },
  {
    id: "TXN-002",
    empleadoId: 1,
    empleadoNombre: "Juan Pérez",
    tipo: "Deducción",
    concepto: "Seguro Social",
    fecha: "2024-01-15",
    monto: 8500,
    estado: "Procesado",
  },
  {
    id: "TXN-003",
    empleadoId: 2,
    empleadoNombre: "María González",
    tipo: "Ingreso",
    concepto: "Horas Extra",
    fecha: "2024-01-16",
    monto: 15000,
    estado: "Pendiente",
  },
  {
    id: "TXN-004",
    empleadoId: 3,
    empleadoNombre: "Carlos Rodríguez",
    tipo: "Deducción",
    concepto: "Préstamo Personal",
    fecha: "2024-01-16",
    monto: 5000,
    estado: "Procesado",
  },
]

export function TransactionsSection() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.empleadoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.concepto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = filterType === "all" || transaction.tipo.toLowerCase() === filterType

    return matchesSearch && matchesType
  })

  const totalIngresos = transactions.filter((t) => t.tipo === "Ingreso").reduce((sum, t) => sum + t.monto, 0)

  const totalDeducciones = transactions.filter((t) => t.tipo === "Deducción").reduce((sum, t) => sum + t.monto, 0)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Receipt className="w-8 h-8 text-orange-600" />
            <span>Registro de Transacciones</span>
          </h1>
          <p className="text-muted-foreground">Gestiona todas las transacciones de ingresos y deducciones</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-600 hover:bg-orange-700">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Transacción
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Registrar Nueva Transacción</DialogTitle>
              <DialogDescription>Registra una nueva transacción de ingreso o deducción</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="empleado">Empleado</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Juan Pérez</SelectItem>
                    <SelectItem value="2">María González</SelectItem>
                    <SelectItem value="3">Carlos Rodríguez</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo de Transacción</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ingreso">Ingreso</SelectItem>
                    <SelectItem value="deduccion">Deducción</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="concepto">Concepto</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar concepto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salario">Salario Base</SelectItem>
                    <SelectItem value="horas-extra">Horas Extra</SelectItem>
                    <SelectItem value="seguro">Seguro Social</SelectItem>
                    <SelectItem value="prestamo">Préstamo Personal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="monto">Monto</Label>
                <Input id="monto" type="number" placeholder="85000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha</Label>
                <Input id="fecha" type="date" />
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">Total Ingresos</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              ${totalIngresos.toLocaleString()}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400">Este mes</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 border-red-200 dark:border-red-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700 dark:text-red-300">Total Deducciones</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900 dark:text-red-100">
              ${totalDeducciones.toLocaleString()}
            </div>
            <p className="text-xs text-red-600 dark:text-red-400">Este mes</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Neto</CardTitle>
            <Receipt className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              ${(totalIngresos - totalDeducciones).toLocaleString()}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400">Diferencia</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buscar Transacciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por empleado, concepto o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="ingreso">Ingresos</SelectItem>
                <SelectItem value="deducción">Deducciones</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Transacciones</CardTitle>
          <CardDescription>{filteredTransactions.length} transacciones encontradas</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Transacción</TableHead>
                <TableHead>Empleado</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-mono text-sm">{transaction.id}</TableCell>
                  <TableCell className="font-medium">{transaction.empleadoNombre}</TableCell>
                  <TableCell>
                    <Badge
                      variant={transaction.tipo === "Ingreso" ? "default" : "destructive"}
                      className={
                        transaction.tipo === "Ingreso" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }
                    >
                      {transaction.tipo === "Ingreso" ? (
                        <TrendingUp className="w-3 h-3 mr-1" />
                      ) : (
                        <TrendingDown className="w-3 h-3 mr-1" />
                      )}
                      {transaction.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell>{transaction.concepto}</TableCell>
                  <TableCell className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{transaction.fecha}</span>
                  </TableCell>
                  <TableCell className="font-mono">${transaction.monto.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={transaction.estado === "Procesado" ? "default" : "secondary"}>
                      {transaction.estado}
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
