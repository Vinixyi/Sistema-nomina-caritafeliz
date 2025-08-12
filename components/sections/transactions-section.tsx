"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getEmpleados, getTransacciones, createTransaccion, deleteTransaccion, updateTransaccion } from "../../app/back/supabasefunction"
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

export function TransactionsSection() {
  // Mapas de conceptos (declarados una sola vez)
  const conceptosMapTexto: Record<number, string> = {
    1: "Salario Base",
    2: "Horas Extra",
    3: "Seguro Social",
    4: "Préstamo Personal",
  }

  const conceptosMap: Record<string, number> = {
    "Salario Base": 1,
    "Horas Extra": 2,
    "Seguro Social": 3,
    "Préstamo Personal": 4,
  }

  // Estados para búsqueda y filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")

  // Modal crear
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Modal editar
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editTransaccion, setEditTransaccion] = useState<Transaccion | null>(null)

  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [transacciones, setTransacciones] = useState<Transaccion[]>([])

  // Campos para nueva transacción
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState<string | undefined>(undefined)
  const [tipoSeleccionado, setTipoSeleccionado] = useState("")
  const [conceptoSeleccionado, setConceptoSeleccionado] = useState("")
  const [monto, setMonto] = useState("")
  const [fecha, setFecha] = useState("")
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("Activo")

  // Campos para editar
  const [editEmpleadoSeleccionado, setEditEmpleadoSeleccionado] = useState<string | undefined>(undefined)
  const [editTipoSeleccionado, setEditTipoSeleccionado] = useState("")
  const [editConceptoSeleccionado, setEditConceptoSeleccionado] = useState("")
  const [editMonto, setEditMonto] = useState("")
  const [editFecha, setEditFecha] = useState("")
  const [editEstadoSeleccionado, setEditEstadoSeleccionado] = useState("Activo")

  type Empleado = {
    id_empleado: number
    nombre: string
  }

  type Transaccion = {
    id_transaccion: string
    id_empleado: number
    tipo: string
    concepto: string
    id_ingreso_deduccion: number
    fecha: string
    monto: number
    estado: string
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const empleadosData = await getEmpleados()
        setEmpleados(empleadosData || [])

        const transaccionesData = await getTransacciones()
        setTransacciones(transaccionesData || [])
      } catch (error) {
        console.error("Error cargando datos:", error)
      }
    }
    fetchData()
  }, [])

  // Filtros y búsqueda
  const filteredTransactions = transacciones.filter((transaction) => {
    const empleado = empleados.find((e) => e.id_empleado === transaction.id_empleado)
    const empleadoNombre = empleado ? empleado.nombre : ""

    const matchesSearch =
      empleadoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (transaction.concepto?.toLowerCase() ?? "").includes(searchTerm.toLowerCase()) ||
      (transaction.id_transaccion ?? "").toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = filterType === "all" || transaction.tipo.toLowerCase() === filterType.toLowerCase()

    return matchesSearch && matchesType
  })

  const totalIngresos = transacciones
    .filter((t) => t.tipo === "Ingreso")
    .reduce((sum, t) => sum + (t.monto || 0), 0)

  const totalDeducciones = transacciones
    .filter((t) => t.tipo === "Deducción")
    .reduce((sum, t) => sum + (t.monto || 0), 0)

  // Guardar nueva transacción
  async function handleGuardar() {
    if (!empleadoSeleccionado || !tipoSeleccionado || !conceptoSeleccionado || !monto || !fecha) {
      alert("Por favor completa todos los campos")
      return
    }

    try {
      const conceptoId = conceptosMap[conceptoSeleccionado]
      if (!conceptoId) {
        alert("Concepto inválido")
        return
      }

      await createTransaccion({
        id_empleado: Number(empleadoSeleccionado),
        id_ingreso_deduccion: conceptoId,
        tipo: tipoSeleccionado.charAt(0).toUpperCase() + tipoSeleccionado.slice(1),
        fecha,
        monto: Number(monto),
        estado: estadoSeleccionado,
      })

      const updatedTransacciones = await getTransacciones()
      setTransacciones(updatedTransacciones || [])

      setEmpleadoSeleccionado(undefined)
      setTipoSeleccionado("")
      setConceptoSeleccionado("")
      setMonto("")
      setFecha("")
      setEstadoSeleccionado("Activo")
      setIsDialogOpen(false)
    } catch (error: unknown) {
      console.error("Error creando transacción:", error)
    }
  }

  // Abrir modal de editar y cargar datos
  function abrirModalEditar(transaccion: Transaccion) {
    setEditTransaccion(transaccion)

    setEditEmpleadoSeleccionado(String(transaccion.id_empleado))
    setEditTipoSeleccionado(transaccion.tipo)
    setEditConceptoSeleccionado(transaccion.concepto)
    setEditMonto(String(transaccion.monto))
    setEditFecha(transaccion.fecha)
    setEditEstadoSeleccionado(transaccion.estado)

    setIsEditDialogOpen(true)
  }

  // Guardar edición
  async function handleGuardarEdicion() {
    if (
      !editEmpleadoSeleccionado ||
      !editTipoSeleccionado ||
      !editConceptoSeleccionado ||
      !editMonto ||
      !editFecha ||
      !editTransaccion
    ) {
      alert("Por favor completa todos los campos")
      return
    }

    try {
      const conceptoId = conceptosMap[editConceptoSeleccionado]
      if (!conceptoId) {
        alert("Concepto inválido")
        return
      }

      await updateTransaccion(editTransaccion.id_transaccion, {
        id_empleado: Number(editEmpleadoSeleccionado),
        id_ingreso_deduccion: conceptoId,
        tipo: editTipoSeleccionado.charAt(0).toUpperCase() + editTipoSeleccionado.slice(1),
        fecha: editFecha,
        monto: Number(editMonto),
        estado: editEstadoSeleccionado,
      })

      const updatedTransacciones = await getTransacciones()
      setTransacciones(updatedTransacciones || [])

      setIsEditDialogOpen(false)
      setEditTransaccion(null)
    } catch (error) {
      console.error("Error actualizando transacción:", error)
    }
  }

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
                <Select value={empleadoSeleccionado} onValueChange={setEmpleadoSeleccionado}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar empleado" />
                  </SelectTrigger>
                  <SelectContent>
                    {empleados.map((emp) => (
                      <SelectItem key={emp.id_empleado} value={String(emp.id_empleado)}>
                        {emp.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo de Transacción</Label>
                <Select value={tipoSeleccionado} onValueChange={setTipoSeleccionado}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ingreso">Ingreso</SelectItem>
                    <SelectItem value="Deducción">Deducción</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="concepto">Concepto</Label>
                <Select value={conceptoSeleccionado} onValueChange={setConceptoSeleccionado}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar concepto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Salario Base">Salario Base</SelectItem>
                    <SelectItem value="Horas Extra">Horas Extra</SelectItem>
                    <SelectItem value="Seguro Social">Seguro Social</SelectItem>
                    <SelectItem value="Préstamo Personal">Préstamo Personal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="monto">Monto</Label>
                <Input
                  id="monto"
                  type="number"
                  placeholder="85000"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estado">Estado</Label>
                <Select value={estadoSeleccionado} onValueChange={setEstadoSeleccionado}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Activo">Activo</SelectItem>
                    <SelectItem value="Inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>                      
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </div>

              <div className="flex space-x-2">
                <Button className="flex-1" onClick={handleGuardar}>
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
                <SelectItem value="Ingreso">Ingresos</SelectItem>
                <SelectItem value="Deducción">Deducciones</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
       {/* Modal editar */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Transacción</DialogTitle>
            <DialogDescription>Modifica los datos de la transacción</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editEmpleado">Empleado</Label>
              <Select value={editEmpleadoSeleccionado} onValueChange={setEditEmpleadoSeleccionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar empleado" />
                </SelectTrigger>
                <SelectContent>
                  {empleados.map((emp) => (
                    <SelectItem key={emp.id_empleado} value={String(emp.id_empleado)}>
                      {emp.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editTipo">Tipo de Transacción</Label>
              <Select value={editTipoSeleccionado} onValueChange={setEditTipoSeleccionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ingreso">Ingreso</SelectItem>
                  <SelectItem value="Deducción">Deducción</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editConcepto">Concepto</Label>
              <Select value={editConceptoSeleccionado} onValueChange={setEditConceptoSeleccionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar concepto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Salario Base">Salario Base</SelectItem>
                  <SelectItem value="Horas Extra">Horas Extra</SelectItem>
                  <SelectItem value="Seguro Social">Seguro Social</SelectItem>
                  <SelectItem value="Préstamo Personal">Préstamo Personal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editMonto">Monto</Label>
              <Input
                id="editMonto"
                type="number"
                placeholder="85000"
                value={editMonto}
                onChange={(e) => setEditMonto(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editEstado">Estado</Label>
              <Select value={editEstadoSeleccionado} onValueChange={setEditEstadoSeleccionado}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editFecha">Fecha</Label>
              <Input
                id="editFecha"
                type="date"
                value={editFecha}
                onChange={(e) => setEditFecha(e.target.value)}
              />
            </div>

            <div className="flex space-x-2">
              <Button className="flex-1" onClick={handleGuardarEdicion}>
                Guardar Cambios
              </Button>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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
              {filteredTransactions.map((transaction) => {
                const empleado = empleados.find((e) => e.id_empleado === transaction.id_empleado)
                return (
                  <TableRow key={transaction.id_transaccion}>
                    <TableCell className="font-mono text-sm">{transaction.id_transaccion}</TableCell>
                    <TableCell className="font-medium">{empleado ? empleado.nombre : "Desconocido"}</TableCell>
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
                    <TableCell>
                      {conceptosMapTexto[(transaction as any).id_ingreso_deduccion] ?? "Desconocido"}
                    </TableCell>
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
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => abrirModalEditar(transaction)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700 bg-transparent"
                          onClick={async () => {
                            if (
                              confirm(
                                `¿Está seguro de eliminar la transacción ${transaction.id_transaccion}?`
                              )
                            ) {
                              await deleteTransaccion(transaction.id_transaccion)
                              const updatedTransacciones = await getTransacciones()
                              setTransacciones(updatedTransacciones || [])
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
