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
  // otros campos si tienes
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
  // otros campos si tienes
}


export function TransactionsSection() {
  // Estados generales
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [transacciones, setTransacciones] = useState<Transaccion[]>([])
  const [tiposIngresos, setTiposIngresos] = useState<Concepto[]>([])
  const [tiposDeducciones, setTiposDeducciones] = useState<Concepto[]>([])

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

  // Mapeo para mostrar texto de concepto por id
  // Se actualizará según datos reales de tipos ingresos/deducciones
  const conceptosMapTexto = {}

  // Efecto para cargar empleados, transacciones y tipos ingresos/deducciones
  useEffect(() => {
    async function fetchData() {
      try {
        const [emps, transs, ingresosRaw, deduccionesRaw] = await Promise.all([
          getEmpleados(),
          getTransacciones(),
          getTiposIngresos(),
          getTiposDeducciones(),
        ])

        // Normalizar para que todos tengan 'id'
        const ingresos = (ingresosRaw || []).map(i => ({
          id: i.id_ingreso,
          nombre: i.nombre,
          depende_salario: i.depende_salario,
          estado: i.estado,
        }))

        const deducciones = (deduccionesRaw || []).map(d => ({
          id: d.id_deduccion,
          nombre: d.nombre,
          depende_salario: d.depende_salario,
          estado: d.estado,
        }))

        setEmpleados(emps || [])
        setTransacciones(transs || [])
        setTiposIngresos(ingresos)
        setTiposDeducciones(deducciones)
      } catch (error) {
        console.error("Error cargando datos:", error)
      }
    }
    fetchData()
  }, [])

  // Actualiza el concepto seleccionado y limpia cuando cambia tipo de transacción
  useEffect(() => {
    setConceptoSeleccionado("")
  }, [tipoSeleccionado])

  // Igual para edición
  useEffect(() => {
    setEditConceptoSeleccionado("")
  }, [editTipoSeleccionado])

  // Función para obtener opciones de concepto según tipo seleccionado (nuevo)
  const opcionesConcepto = tipoSeleccionado === "Ingreso" ? tiposIngresos : tipoSeleccionado === "Deduccion" ? tiposDeducciones : []

  // Función para obtener opciones de concepto según tipo seleccionado (edición)
  const opcionesConceptoEdit = editTipoSeleccionado === "Ingreso" ? tiposIngresos : editTipoSeleccionado === "Deduccion" ? tiposDeducciones : []

  // Función para guardar nueva transacción
  async function handleGuardar() {
    if (!empleadoSeleccionado || !tipoSeleccionado || !conceptoSeleccionado || !monto || !estadoSeleccionado || !fecha) {
      alert("Por favor completa todos los campos.")
      return
    }
    try {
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
      // limpiar campos
      setEmpleadoSeleccionado("")
      setTipoSeleccionado("")
      setConceptoSeleccionado("")
      setMonto("")
      setEstadoSeleccionado("")
      setFecha("")
      } catch (error) {
      if (error instanceof Error) {
        alert("Error al guardar transacción: " + error.message)
      } else {
        alert("Error desconocido al guardar transacción")
      }
    }
  }

  // Abrir modal editar y setear datos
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

  // Guardar cambios edición
  async function handleGuardarEdicion() {
    if (!editEmpleadoSeleccionado || !editTipoSeleccionado || !editConceptoSeleccionado || !editMonto || !editEstadoSeleccionado || !editFecha) {
      alert("Por favor completa todos los campos.")
      return
    }
    try {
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
  if (error instanceof Error) {
    alert("Error al guardar transacción: " + error.message)
  } else {
    alert("Error desconocido al guardar transacción")
  }
    }
  }

  // Filtrado y búsqueda
  const filteredTransactions = transacciones.filter((t) => {
    if (filterType !== "all" && t.tipo !== filterType) return false
    if (!searchTerm) return true
    const empleado = empleados.find(e => e.id_empleado === t.id_empleado)
    const textoEmpleado = empleado ? empleado.nombre.toLowerCase() : ""
    const textoConcepto = (() => {
      const tipoArray = t.tipo === "Ingreso" ? tiposIngresos : tiposDeducciones
      const concepto = tipoArray.find(c => c.id === t.id_ingreso_deduccion)
      return concepto ? concepto.nombre.toLowerCase() : ""
    })()
    return (
      textoEmpleado.includes(searchTerm.toLowerCase()) ||
      textoConcepto.includes(searchTerm.toLowerCase()) ||
      String(t.id_transaccion).includes(searchTerm)
    )
  })

  // Totales para resumen (por tipo y estado activo)
  const totalIngresos = transacciones
    .filter(t => t.tipo === "Ingreso" && t.estado === "Activo")
    .reduce((acc, cur) => acc + Number(cur.monto), 0)
  const totalDeducciones = transacciones
    .filter(t => t.tipo === "Deduccion" && t.estado === "Activo")
    .reduce((acc, cur) => acc + Number(cur.monto), 0)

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
                    <SelectItem value="Deduccion">Deduccion</SelectItem>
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
  {opcionesConcepto
    .filter((item) => item.id !== undefined && item.id !== null)
    .map((item) => (
      <SelectItem key={`${tipoSeleccionado}-${item.id}`} value={String(item.id)}>
        {item.nombre}
      </SelectItem>
    ))}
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
                  <SelectItem value="Deduccion">Deduccion</SelectItem>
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
                 {opcionesConceptoEdit.map((item) => (
                    <SelectItem key={`${editTipoSeleccionado}-${item.id}`} value={String(item.id)}>
                      {item.nombre}
                    </SelectItem>
                  ))}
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
                const tipoArray = transaction.tipo === "Ingreso" ? tiposIngresos : tiposDeducciones
                const concepto = tipoArray.find((c) => c.id === transaction.id_ingreso_deduccion)
                return (
                  <TableRow key={transaction.id_transaccion}>
                    <TableCell className="font-mono text-sm">{transaction.id_transaccion}</TableCell>
                    <TableCell className="font-medium">{empleado ? empleado.nombre : "Desconocido"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={transaction.tipo === "Ingreso" ? "default" : "destructive"}
                        className={
                          transaction.tipo === "Ingreso"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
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
                    <TableCell>{concepto ? concepto.nombre : "Desconocido"}</TableCell>
                    <TableCell className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>{transaction.fecha}</span>
                    </TableCell>
                    <TableCell className="font-mono">${Number(transaction.monto).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={transaction.estado === "Activo" ? "default" : "secondary"}>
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
                              confirm(`¿Está seguro de eliminar la transacción ${transaction.id_transaccion}?`)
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
