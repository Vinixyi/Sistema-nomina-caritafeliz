"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Download, DollarSign } from "lucide-react"
import { getEmpleados, getDepartamentos, getPuestos } from "../../app/back/supabasefunction"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

type Departamento = {
  id_departamento: number
  nombre: string
}

type Puesto = {
  id_puesto: number
  nombre: string
}

type Empleado = {
  id_empleado: number
  cedula: string
  nombre: string
  id_departamento: number
  id_puesto: number
  salario_mensual: number
  activo: boolean
}

export function QueriesSection() {
  const [results, setResults] = useState<Empleado[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [departamentos, setDepartamentos] = useState<Departamento[]>([])
  const [puestos, setPuestos] = useState<Puesto[]>([])
  const [queryType, setQueryType] = useState("employees")
  const [department, setDepartment] = useState("")
  const [position, setPosition] = useState("")
  const [salaryMin, setSalaryMin] = useState("")
  const [salaryMax, setSalaryMax] = useState("")

  useEffect(() => {
    async function fetchSelectData() {
      try {
        const deps = await getDepartamentos()
        const pos = await getPuestos()
        setDepartamentos(deps || [])
        setPuestos(pos || [])
      } catch (e) {
        setError("Error al cargar departamentos o puestos")
      }
    }
    fetchSelectData()
  }, [])

  const handleSearch = async () => {
    setLoading(true)
    setError(null)
    try {
      let empleados = await getEmpleados()
      if (!empleados) empleados = []

      let filtered = empleados

      if (department && department !== "all") {
        filtered = filtered.filter(emp => String(emp.id_departamento) === department)
      }

      if (position && position !== "all") {
        filtered = filtered.filter(emp => String(emp.id_puesto) === position)
      }

      if (salaryMin) {
        filtered = filtered.filter(emp => emp.salario_mensual >= Number(salaryMin))
      }

      if (salaryMax) {
        filtered = filtered.filter(emp => emp.salario_mensual <= Number(salaryMax))
      }

      setResults(filtered)
    } catch (err) {
      setError("Error al cargar empleados")
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setQueryType("employees")
    setDepartment("")
    setPosition("")
    setSalaryMin("")
    setSalaryMax("")
    setResults([])
  }

  const exportToPDF = () => {
    if (results.length === 0) return

    setLoading(true)
    try {
      const pdf = new jsPDF('p', 'pt', 'a4')
      const date = new Date().toLocaleDateString()

      // Título
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(18)
      pdf.setTextColor(40, 40, 40)
      pdf.text(`Reporte de Empleados - ${date}`, pdf.internal.pageSize.getWidth() / 2, 40, { align: 'center' })

      // Filtros aplicados
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(12)
      pdf.setTextColor(80, 80, 80)
      
      let filtersText = "Filtros aplicados: "
      if (department && department !== "all") {
        const deptName = departamentos.find(d => String(d.id_departamento) === department)?.nombre || department
        filtersText += `Departamento: ${deptName}, `
      }
      if (position && position !== "all") {
        const positionName = puestos.find(p => String(p.id_puesto) === position)?.nombre || position
        filtersText += `Puesto: ${positionName}, `
      }
      if (salaryMin) filtersText += `Salario Mín: $${Number(salaryMin).toLocaleString()}, `
      if (salaryMax) filtersText += `Salario Máx: $${Number(salaryMax).toLocaleString()}`

      pdf.text(filtersText, 40, 70, { maxWidth: 500 })

      // Datos de la tabla
      const headers = [
        ['Cédula', 'Nombre', 'Departamento', 'Puesto', 'Salario', 'Estado']
      ]

      const data = results.map(emp => [
        emp.cedula,
        emp.nombre,
        departamentos.find(d => d.id_departamento === emp.id_departamento)?.nombre || "N/A",
        puestos.find(p => p.id_puesto === emp.id_puesto)?.nombre || "N/A",
        `$${emp.salario_mensual.toLocaleString()}`,
        emp.activo ? "Activo" : "Inactivo"
      ])

      // Generar tabla
      autoTable(pdf, {
        head: headers,
        body: data,
        startY: 100,
        margin: { top: 100 },
        styles: {
          cellPadding: 6,
          fontSize: 10,
          valign: 'middle',
          textColor: [0, 0, 0],
          font: 'helvetica'
        },
        headStyles: {
          fillColor: [220, 220, 220],
          textColor: [0, 0, 0],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        columnStyles: {
          0: { cellWidth: 'auto' },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 'auto' },
          3: { cellWidth: 'auto' },
          4: { cellWidth: 'auto' },
          5: { cellWidth: 'auto' }
        }
      })

      // Pie de página
      pdf.setFontSize(10)
      pdf.setTextColor(120, 120, 120)
      pdf.text(
        `Generado el ${new Date().toLocaleString()}`,
        pdf.internal.pageSize.getWidth() / 2,
        pdf.internal.pageSize.getHeight() - 20,
        { align: 'center' }
      )

      pdf.save(`reporte_empleados_${date.replace(/\//g, '-')}.pdf`)
    } catch (error) {
      console.error("Error al generar PDF:", error)
      setError("Error al generar el PDF. Intente nuevamente.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    handleSearch()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Search className="w-8 h-8 text-indigo-600" />
            <span>Consultas Avanzadas</span>
          </h1>
          <p className="text-muted-foreground">Realiza consultas personalizadas sobre empleados</p>
        </div>
        <Button 
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={exportToPDF}
          disabled={results.length === 0 || loading}
        >
          <Download className="w-4 h-4 mr-2" />
          Exportar a PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-indigo-600" />
            <span>Constructor de Consultas</span>
          </CardTitle>
          <CardDescription>Define los criterios de búsqueda para obtener información específica</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="queryType">Tipo de Consulta</Label>
            <Select value={queryType} onValueChange={setQueryType}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar tipo de consulta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employees">Empleados por Criterios</SelectItem>
                <SelectItem value="transactions" disabled>Transacciones (Próximamente)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Departamento</Label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los departamentos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {departamentos.map((d) => (
                    <SelectItem key={d.id_departamento} value={String(d.id_departamento)}>
                      {d.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Puesto</Label>
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los puestos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {puestos.map((p) => (
                    <SelectItem key={p.id_puesto} value={String(p.id_puesto)}>
                      {p.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Rango Salarial</Label>
              <div className="flex space-x-2">
                <Input
                  placeholder="Mín"
                  type="number"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                />
                <Input
                  placeholder="Máx"
                  type="number"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <Button onClick={handleSearch} className="bg-indigo-600 hover:bg-indigo-700">
              <Search className="w-4 h-4 mr-2" />
              {loading ? "Buscando..." : "Ejecutar Consulta"}
            </Button>
            <Button variant="outline" onClick={clearFilters}>
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resultados de la Consulta</CardTitle>
          <CardDescription>
            {loading ? "Cargando..." : `${results.length} registros encontrados`}
            {results.length > 0 && (
              <span className="ml-2 text-indigo-600">
                <DollarSign className="inline h-4 w-4 mr-1" />
                Salario promedio: ${(results.reduce((acc, emp) => acc + emp.salario_mensual, 0) / results.length).toLocaleString(undefined, {maximumFractionDigits: 2})}
              </span>
            )}
          </CardDescription>
          {error && <p className="text-red-600">{error}</p>}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cédula</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Puesto</TableHead>
                <TableHead>Salario</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((emp) => (
                <TableRow key={emp.id_empleado}>
                  <TableCell className="font-mono">{emp.cedula}</TableCell>
                  <TableCell className="font-medium">{emp.nombre}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {departamentos.find(d => d.id_departamento === emp.id_departamento)?.nombre || "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {puestos.find(p => p.id_puesto === emp.id_puesto)?.nombre || "N/A"}
                  </TableCell>
                  <TableCell className="font-mono">${emp.salario_mensual.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={emp.activo ? "default" : "secondary"}>
                      {emp.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {results.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No hay resultados para mostrar. Aplica filtros diferentes o intenta de nuevo.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}