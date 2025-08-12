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
  // Mapas de conceptos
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

  // Estados para modales
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editTransaccion, setEditTransaccion] = useState<Transaccion | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Estados para datos
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [transacciones, setTransacciones] = useState<Transaccion[]>([])

  // Estados para formulario de creación
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState<string | undefined>(undefined)
  const [tipoSeleccionado, setTipoSeleccionado] = useState("")
  const [conceptoSeleccionado, setConceptoSeleccionado] = useState("")
  const [monto, setMonto] = useState("")
  const [fecha, setFecha] = useState("")
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("Activo")

  // Estados para formulario de edición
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
        const [empleadosData, transaccionesData] = await Promise.all([
          getEmpleados(),
          getTransacciones()
        ])
        
        setEmpleados(empleadosData || [])
        setTransacciones(transaccionesData || [])
      } catch (error) {
        console.error("Error cargando datos:", error)
        alert("Error al cargar los datos. Por favor recarga la página.")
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
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      // Validaciones
      if (!empleadoSeleccionado || !tipoSeleccionado || !conceptoSeleccionado || !monto || !fecha) {
        throw new Error("Por favor completa todos los campos requeridos")
      }

      const montoNum = Number(monto)
      if (isNaN(montoNum) || montoNum <= 0) {
        throw new Error("El monto debe ser un número positivo")
      }

      if (!fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        throw new Error("Formato de fecha inválido. Use YYYY-MM-DD")
      }

      const conceptoId = conceptosMap[conceptoSeleccionado]
      if (!conceptoId) {
        throw new Error("Concepto inválido")
      }

      // Crear transacción
      const result = await createTransaccion({
        id_empleado: Number(empleadoSeleccionado),
        id_ingreso_deduccion: conceptoId,
        tipo: tipoSeleccionado.charAt(0).toUpperCase() + tipoSeleccionado.slice(1),
        fecha,
        monto: montoNum,
        estado: estadoSeleccionado,
      })

      if (result?.error) {
        throw result.error
      }

      // Actualizar lista
      const updatedTransacciones = await getTransacciones()
      setTransacciones(updatedTransacciones || [])

      // Resetear formulario
      setEmpleadoSeleccionado(undefined)
      setTipoSeleccionado("")
      setConceptoSeleccionado("")
      setMonto("")
      setFecha("")
      setEstadoSeleccionado("Activo")
      setIsDialogOpen(false)
    } catch (error: unknown) {
      console.error("Error creando transacción:", error)
      alert(
        error instanceof Error 
          ? error.message 
          : "Ocurrió un error al crear la transacción. Por favor intente nuevamente."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Abrir modal de edición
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
    if (isSubmitting || !editTransaccion) return
    setIsSubmitting(true)

    try {
      // Validaciones
      if (!editEmpleadoSeleccionado || !editTipoSeleccionado || !editConceptoSeleccionado || !editMonto || !editFecha) {
        throw new Error("Por favor completa todos los campos requeridos")
      }

      const montoNum = Number(editMonto)
      if (isNaN(montoNum) || montoNum <= 0) {
        throw new Error("El monto debe ser un número positivo")
      }

      if (!editFecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        throw new Error("Formato de fecha inválido. Use YYYY-MM-DD")
      }

      const conceptoId = conceptosMap[editConceptoSeleccionado]
      if (!conceptoId) {
        throw new Error("Concepto inválido")
      }

      // Actualizar transacción
      const result = await updateTransaccion(editTransaccion.id_transaccion, {
        id_empleado: Number(editEmpleadoSeleccionado),
        id_ingreso_deduccion: conceptoId,
        tipo: editTipoSeleccionado.charAt(0).toUpperCase() + editTipoSeleccionado.slice(1),
        fecha: editFecha,
        monto: montoNum,
        estado: editEstadoSeleccionado,
      })

      if (result?.error) {
        throw result.error
      }

      // Actualizar lista
      const updatedTransacciones = await getTransacciones()
      setTransacciones(updatedTransacciones || [])
      setIsEditDialogOpen(false)
      setEditTransaccion(null)
    } catch (error: unknown) {
      console.error("Error actualizando transacción:", error)
      alert(
        error instanceof Error 
          ? error.message 
          : "Ocurrió un error al actualizar la transacción. Por favor intente nuevamente."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleEliminar(id: string) {
  if (isDeleting) return
  if (!confirm("¿Está seguro de eliminar esta transacción?")) return

  setIsDeleting(true)
  try {
    const data = await deleteTransaccion(id)
    // No necesitas revisar 'error' porque si hubo error se lanzó excepción

    const updatedTransacciones = await getTransacciones()
    setTransacciones(updatedTransacciones || [])
  } catch (error) {
    console.error("Error eliminando transacción:", error)
    alert("Ocurrió un error al eliminar la transacción. Por favor intente nuevamente.")
  } finally {
    setIsDeleting(false)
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
                <Label htmlFor="empleado">Empleado *</Label>
                <Select 
                  value={empleadoSeleccionado} 
                  onValueChange={setEmpleadoSeleccionado}
                  disabled={isSubmitting}
                >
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
                <Label htmlFor="tipo">Tipo de Transacción *</Label>
                <Select 
                  value={tipoSeleccionado} 
                  onValueChange={setTipoSeleccionado}
                  disabled={isSubmitting}
                >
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
                <Label htmlFor="concepto">Concepto *</Label>
                <Select 
                  value={conceptoSeleccionado} 
                  onValueChange={setConceptoSeleccionado}
                  disabled={isSubmitting}
                >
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
                <Label htmlFor="monto">Monto *</Label>
                <Input
                  id="monto"
                  type="number"
                  placeholder="85000"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  disabled={isSubmitting}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha *</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estado">Estado</Label>
                <Select 
                  value={estadoSeleccionado} 
                  onValueChange={setEstadoSeleccionado}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Activo">Activo</SelectItem>
                    <SelectItem value="Inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button 
                  className="flex-1" 
                  onClick={handleGuardar}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Guardando...
                    </>
                  ) : "Guardar"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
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
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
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
              <SelectTrigger className="w-full md:w-48">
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
              <Label htmlFor="editEmpleado">Empleado *</Label>
              <Select 
                value={editEmpleadoSeleccionado} 
                onValueChange={setEditEmpleadoSeleccionado}
                disabled={isSubmitting}
              >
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
              <Label htmlFor="editTipo">Tipo de Transacción *</Label>
              <Select 
                value={editTipoSeleccionado} 
                onValueChange={setEditTipoSeleccionado}
                disabled={isSubmitting}
              >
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
              <Label htmlFor="editConcepto">Concepto *</Label>
              <Select 
                value={editConceptoSeleccionado} 
                onValueChange={setEditConceptoSeleccionado}
                disabled={isSubmitting}
              >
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
              <Label htmlFor="editMonto">Monto *</Label>
              <Input
                id="editMonto"
                type="number"
                placeholder="85000"
                value={editMonto}
                onChange={(e) => setEditMonto(e.target.value)}
                disabled={isSubmitting}
                min="0"
                step="0.01"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editFecha">Fecha *</Label>
              <Input
                id="editFecha"
                type="date"
                value={editFecha}
                onChange={(e) => setEditFecha(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editEstado">Estado</Label>
              <Select 
                value={editEstadoSeleccionado} 
                onValueChange={setEditEstadoSeleccionado}
                disabled={isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button 
                className="flex-1" 
                onClick={handleGuardarEdicion}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Guardando...
                  </>
                ) : "Guardar Cambios"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsEditDialogOpen(false)}
                disabled={isSubmitting}
              >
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
          <div className="overflow-x-auto">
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
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((transaction) => {
                    const empleado = empleados.find((e) => e.id_empleado === transaction.id_empleado)
                    return (
                      <TableRow key={transaction.id_transaccion}>
                        <TableCell className="font-mono text-sm">{transaction.id_transaccion}</TableCell>
                        <TableCell className="font-medium">{empleado ? empleado.nombre : "Desconocido"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={transaction.tipo === "Ingreso" ? "default" : "destructive"}
                            className={
                              transaction.tipo === "Ingreso" 
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" 
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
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
                        <TableCell className="font-mono">
                          ${transaction.monto.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={transaction.estado === "Activo" ? "default" : "secondary"}
                            className={
                              transaction.estado === "Activo"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                            }
                          >
                            {transaction.estado}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => abrirModalEditar(transaction)}
                              disabled={isSubmitting || isDeleting}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              onClick={() => handleEliminar(transaction.id_transaccion)}
                              disabled={isSubmitting || isDeleting}
                            >
                              {isDeleting ? (
                                <svg className="animate-spin h-4 w-4 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No se encontraron transacciones
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}