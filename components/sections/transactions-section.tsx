"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  getEmpleados,
  getTransacciones,
  createTransaccion,
  deleteTransaccion,
  updateTransaccion,
  getTiposIngresos,
  getTiposDeducciones,
} from "../../app/back/supabasefunction"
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

interface Empleado {
  id_empleado: number
  nombre: string
  salario_base?: number | null
}

interface Transaccion {
  id_transaccion: number
  id_empleado: number
  id_ingreso_deduccion: number
  tipo: "Ingreso" | "Deduccion"
  fecha: string
  monto: number
  estado: string
}

interface Concepto {
  id: number
  nombre: string
  depende_salario: boolean
  estado: string
}

interface BalanceEmpleado {
  id_empleado: number
  nombre: string
  totalIngresos: number
  totalDeducciones: number
  balance: number
}

export function TransactionsSection() {
  // Estados generales
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [transacciones, setTransacciones] = useState<Transaccion[]>([])
  const [tiposIngresos, setTiposIngresos] = useState<Concepto[]>([])
  const [tiposDeducciones, setTiposDeducciones] = useState<Concepto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Estados filtro y búsqueda
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")

  // Estados formulario nuevo
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState("")
  const [tipoSeleccionado, setTipoSeleccionado] = useState("")
  const [conceptoSeleccionado, setConceptoSeleccionado] = useState("")
  const [monto, setMonto] = useState("")
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("")
  const [fecha, setFecha] = useState("")

  // Estados para edición
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editEmpleadoSeleccionado, setEditEmpleadoSeleccionado] = useState("")
  const [editTipoSeleccionado, setEditTipoSeleccionado] = useState("")
  const [editConceptoSeleccionado, setEditConceptoSeleccionado] = useState("")
  const [editMonto, setEditMonto] = useState("")
  const [editEstadoSeleccionado, setEditEstadoSeleccionado] = useState("")
  const [editFecha, setEditFecha] = useState("")

  // Cargar datos iniciales
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)
        
        const [emps, transs, ingresosRaw, deduccionesRaw] = await Promise.all([
          getEmpleados(),
          getTransacciones(),
          getTiposIngresos(),
          getTiposDeducciones(),
        ])

        const empleadosNormalizados = (emps || []).map(emp => ({
          ...emp,
          salario_base: emp.salario_base || 0
        }))

        const ingresos = (ingresosRaw || []).map(i => ({
          id: i.id_ingreso,
          nombre: i.nombre,
          depende_salario: i.depende_salario || false,
          estado: i.estado || "Activo"
        }))

        const deducciones = (deduccionesRaw || []).map(d => ({
          id: d.id_deduccion,
          nombre: d.nombre,
          depende_salario: d.depende_salario || false,
          estado: d.estado || "Activo"
        }))

        setEmpleados(empleadosNormalizados)
        setTransacciones(transs || [])
        setTiposIngresos(ingresos)
        setTiposDeducciones(deducciones)
      } catch (err) {
        console.error("Error cargando datos:", err)
        setError("Error al cargar los datos. Intente nuevamente.")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Actualizar monto cuando se selecciona un concepto que depende del salario
  useEffect(() => {
    if (conceptoSeleccionado && tipoSeleccionado && empleadoSeleccionado) {
      const concepto = tipoSeleccionado === "Ingreso" 
        ? tiposIngresos.find(i => i.id === Number(conceptoSeleccionado))
        : tiposDeducciones.find(d => d.id === Number(conceptoSeleccionado))
      
      if (concepto?.depende_salario) {
        const empleado = empleados.find(e => e.id_empleado === Number(empleadoSeleccionado))
        if (empleado && empleado.salario_base !== undefined && empleado.salario_base !== null) {
          setMonto(empleado.salario_base.toString())
        } else {
          setMonto("")
          alert("El empleado seleccionado no tiene un salario base definido")
        }
      }
    }
  }, [conceptoSeleccionado, tipoSeleccionado, empleadoSeleccionado, empleados, tiposIngresos, tiposDeducciones])

  // Limpiar al cambiar tipo de transacción
  useEffect(() => {
    setConceptoSeleccionado("")
    setMonto("")
  }, [tipoSeleccionado])

  // Limpiar al cambiar tipo de transacción en edición
  useEffect(() => {
    setEditConceptoSeleccionado("")
    setEditMonto("")
  }, [editTipoSeleccionado])

  // Obtener opciones de concepto activas
  const opcionesConcepto = tipoSeleccionado === "Ingreso" 
    ? tiposIngresos.filter(i => i.estado === "Activo") 
    : tipoSeleccionado === "Deduccion" 
      ? tiposDeducciones.filter(d => d.estado === "Activo")
      : []

  const opcionesConceptoEdit = editTipoSeleccionado === "Ingreso" 
    ? tiposIngresos.filter(i => i.estado === "Activo")
    : editTipoSeleccionado === "Deduccion" 
      ? tiposDeducciones.filter(d => d.estado === "Activo")
      : []

  // Validar monto positivo
  const validarMonto = (value: string) => {
    const num = Number(value)
    return !isNaN(num) && num >= 0
  }

  // Calcular balances por empleado
  const calcularBalances = (): BalanceEmpleado[] => {
    return empleados.map(empleado => {
      const transaccionesEmpleado = transacciones.filter(t => t.id_empleado === empleado.id_empleado)
      
      const totalIngresos = transaccionesEmpleado
        .filter(t => t.tipo === "Ingreso" && t.estado === "Activo")
        .reduce((sum, t) => sum + t.monto, 0)
        
      const totalDeducciones = transaccionesEmpleado
        .filter(t => t.tipo === "Deduccion" && t.estado === "Activo")
        .reduce((sum, t) => sum + t.monto, 0)
        
      return {
        id_empleado: empleado.id_empleado,
        nombre: empleado.nombre,
        totalIngresos,
        totalDeducciones,
        balance: totalIngresos - totalDeducciones
      }
    }).sort((a, b) => b.balance - a.balance)
  }

  // Guardar nueva transacción
  async function handleGuardar() {
    if (!empleadoSeleccionado || !tipoSeleccionado || !conceptoSeleccionado || !monto || !estadoSeleccionado || !fecha) {
      alert("Por favor complete todos los campos.")
      return
    }

    if (!validarMonto(monto)) {
      alert("El monto debe ser un número positivo.")
      return
    }

    try {
      setLoading(true)
      const nueva = await createTransaccion({
        id_empleado: Number(empleadoSeleccionado),
        id_ingreso_deduccion: Number(conceptoSeleccionado),
        tipo: tipoSeleccionado,
        fecha,
        monto: Number(monto),
        estado: estadoSeleccionado,
      })
      setTransacciones([...transacciones, nueva])
      setIsDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error("Error al guardar:", error)
      alert(error instanceof Error ? error.message : "Error desconocido al guardar")
    } finally {
      setLoading(false)
    }
  }

  // Resetear formulario
  const resetForm = () => {
    setEmpleadoSeleccionado("")
    setTipoSeleccionado("")
    setConceptoSeleccionado("")
    setMonto("")
    setEstadoSeleccionado("")
    setFecha("")
  }

  // Abrir modal de edición
  function abrirModalEditar(transaccion: Transaccion) {
    setEditId(transaccion.id_transaccion)
    setEditEmpleadoSeleccionado(String(transaccion.id_empleado))
    setEditTipoSeleccionado(transaccion.tipo)
    setEditConceptoSeleccionado(String(transaccion.id_ingreso_deduccion))
    setEditMonto(String(transaccion.monto))
    setEditEstadoSeleccionado(transaccion.estado)
    setEditFecha(transaccion.fecha)
    setIsEditDialogOpen(true)
  }

  // Guardar edición
  async function handleGuardarEdicion() {
    if (!editId || !editEmpleadoSeleccionado || !editTipoSeleccionado || !editConceptoSeleccionado || !editMonto || !editEstadoSeleccionado || !editFecha) {
      alert("Por favor complete todos los campos.")
      return
    }

    if (!validarMonto(editMonto)) {
      alert("El monto debe ser un número positivo.")
      return
    }

    try {
      setLoading(true)
      const editada = await updateTransaccion(editId, {
        id_empleado: Number(editEmpleadoSeleccionado),
        id_ingreso_deduccion: Number(editConceptoSeleccionado),
        tipo: editTipoSeleccionado,
        fecha: editFecha,
        monto: Number(editMonto),
        estado: editEstadoSeleccionado,
      })
      setTransacciones(transacciones.map(t => (t.id_transaccion === editId ? editada : t)))
      setIsEditDialogOpen(false)
    } catch (error) {
      console.error("Error al editar:", error)
      alert(error instanceof Error ? error.message : "Error desconocido al editar")
    } finally {
      setLoading(false)
    }
  }

  // Filtrar transacciones
  const filteredTransactions = transacciones.filter((t) => {
    if (filterType !== "all" && t.tipo !== filterType) return false
    if (!searchTerm) return true
    
    const empleado = empleados.find(e => e.id_empleado === t.id_empleado)
    const textoEmpleado = empleado?.nombre.toLowerCase() || ""
    
    const concepto = t.tipo === "Ingreso" 
      ? tiposIngresos.find(i => i.id === t.id_ingreso_deduccion)
      : tiposDeducciones.find(d => d.id === t.id_ingreso_deduccion)
    const textoConcepto = concepto?.nombre.toLowerCase() || ""
    
    return (
      textoEmpleado.includes(searchTerm.toLowerCase()) ||
      textoConcepto.includes(searchTerm.toLowerCase()) ||
      String(t.id_transaccion).includes(searchTerm)
    )
  })

  if (loading && !transacciones.length) {
    return <div className="p-6 text-center">Cargando datos...</div>
  }

  if (error) {
    return <div className="p-6 text-center text-red-600">{error}</div>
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
            <Button className="bg-orange-600 hover:bg-orange-700" disabled={loading}>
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
                  disabled={loading}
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
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ingreso">Ingreso</SelectItem>
                    <SelectItem value="Deduccion">Deduccion</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="concepto">Concepto *</Label>
                <Select 
                  value={conceptoSeleccionado} 
                  onValueChange={setConceptoSeleccionado}
                  disabled={!tipoSeleccionado || loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar concepto" />
                  </SelectTrigger>
                  <SelectContent>
                    {opcionesConcepto.map((item) => (
                      <SelectItem key={`${tipoSeleccionado}-${item.id}`} value={String(item.id)}>
                        {item.nombre}
                      </SelectItem>
                    ))}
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
                  onChange={(e) => validarMonto(e.target.value) && setMonto(e.target.value)}
                  min="0"
                  step="0.01"
                  disabled={loading}
                />
                {!validarMonto(monto) && monto !== "" && (
                  <p className="text-sm text-red-600">El monto debe ser positivo</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="estado">Estado *</Label>
                <Select 
                  value={estadoSeleccionado} 
                  onValueChange={setEstadoSeleccionado}
                  disabled={loading}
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

              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha *</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <Button 
                  className="flex-1" 
                  onClick={handleGuardar}
                  disabled={loading}
                >
                  {loading ? "Guardando..." : "Guardar"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Balance por Empleado */}
      <Card>
        <CardHeader>
          <CardTitle>Balance por Empleado</CardTitle>
          <CardDescription>Resumen acumulado de ingresos y deducciones por empleado</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empleado</TableHead>
                <TableHead className="text-right">Total Ingresos</TableHead>
                <TableHead className="text-right">Total Deducciones</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {calcularBalances().map((empleado) => (
                <TableRow key={empleado.id_empleado}>
                  <TableCell className="font-medium">{empleado.nombre}</TableCell>
                  <TableCell className="text-right font-mono text-green-600 dark:text-green-400">
                    ${empleado.totalIngresos.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono text-red-600 dark:text-red-400">
                    ${empleado.totalDeducciones.toLocaleString()}
                  </TableCell>
                  <TableCell className={`text-right font-mono font-bold ${
                    empleado.balance >= 0 
                      ? "text-green-600 dark:text-green-400" 
                      : "text-red-600 dark:text-red-400"
                  }`}>
                    ${empleado.balance.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buscar Transacciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar por empleado, concepto o ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                disabled={loading}
              />
            </div>
            <Select 
              value={filterType} 
              onValueChange={setFilterType}
              disabled={loading}
            >
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="Ingreso">Ingresos</SelectItem>
                <SelectItem value="Deduccion">Deducciones</SelectItem>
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
                disabled={loading}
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
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ingreso">Ingreso</SelectItem>
                  <SelectItem value="Deduccion">Deduccion</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editConcepto">Concepto *</Label>
              <Select 
                value={editConceptoSeleccionado} 
                onValueChange={setEditConceptoSeleccionado}
                disabled={!editTipoSeleccionado || loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar concepto" />
                </SelectTrigger>
                <SelectContent>
                  {opcionesConceptoEdit.map((item) => (
                    <SelectItem key={`${editTipoSeleccionado}-${item.id}`} value={String(item.id)}>
                      {item.nombre}
                    </SelectItem>
                  ))}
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
                onChange={(e) => validarMonto(e.target.value) && setEditMonto(e.target.value)}
                min="0"
                step="0.01"
                disabled={loading}
              />
              {!validarMonto(editMonto) && editMonto !== "" && (
                <p className="text-sm text-red-600">El monto debe ser positivo</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="editEstado">Estado *</Label>
              <Select 
                value={editEstadoSeleccionado} 
                onValueChange={setEditEstadoSeleccionado}
                disabled={loading}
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

            <div className="space-y-2">
              <Label htmlFor="editFecha">Fecha *</Label>
              <Input
                id="editFecha"
                type="date"
                value={editFecha}
                onChange={(e) => setEditFecha(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <Button 
                className="flex-1" 
                onClick={handleGuardarEdicion}
                disabled={loading}
              >
                {loading ? "Guardando..." : "Guardar Cambios"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsEditDialogOpen(false)}
                disabled={loading}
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
          <CardDescription>
            {loading ? "Cargando..." : `${filteredTransactions.length} transacciones encontradas`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading && !filteredTransactions.length ? (
            <div className="text-center py-8">Cargando transacciones...</div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-8">No se encontraron transacciones</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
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
                    const concepto = transaction.tipo === "Ingreso" 
                      ? tiposIngresos.find((c) => c.id === transaction.id_ingreso_deduccion)
                      : tiposDeducciones.find((c) => c.id === transaction.id_ingreso_deduccion)
                    
                    return (
                      <TableRow key={transaction.id_transaccion}>
                        <TableCell className="font-mono text-sm">{transaction.id_transaccion}</TableCell>
                        <TableCell className="font-medium">
                          {empleado?.nombre || "Desconocido"}
                        </TableCell>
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
                        <TableCell>{concepto?.nombre || "Desconocido"}</TableCell>
                        <TableCell className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{transaction.fecha}</span>
                        </TableCell>
                        <TableCell className="font-mono">
                          ${Number(transaction.monto).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={transaction.estado === "Activo" ? "default" : "secondary"}
                            className={
                              transaction.estado === "Activo"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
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
                              disabled={loading}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700 bg-transparent"
                              onClick={async () => {
                                if (confirm(`¿Está seguro de eliminar la transacción ${transaction.id_transaccion}?`)) {
                                  try {
                                    setLoading(true)
                                    await deleteTransaccion(transaction.id_transaccion)
                                    const updated = await getTransacciones()
                                    setTransacciones(updated || [])
                                  } catch (error) {
                                    console.error("Error al eliminar:", error)
                                    alert(error instanceof Error ? error.message : "Error al eliminar")
                                  } finally {
                                    setLoading(false)
                                  }
                                }
                              }}
                              disabled={loading}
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}