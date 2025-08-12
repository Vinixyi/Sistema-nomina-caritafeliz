"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Download, Calendar, Users, Building2, DollarSign } from "lucide-react"

// Mock data for query results
const queryResults = [
  {
    id: 1,
    cedula: "001-123456-7",
    nombre: "Juan Pérez",
    departamento: "Desarrollo",
    puesto: "Desarrollador Senior",
    salario: 85000,
    transacciones: 12,
  },
  {
    id: 2,
    cedula: "001-234567-8",
    nombre: "María González",
    departamento: "Recursos Humanos",
    puesto: "Gerente de RRHH",
    salario: 95000,
    transacciones: 8,
  },
  {
    id: 3,
    cedula: "001-345678-9",
    nombre: "Carlos Rodríguez",
    departamento: "Finanzas",
    puesto: "Contador",
    salario: 70000,
    transacciones: 15,
  },
]

export function QueriesSection() {
  const [queryType, setQueryType] = useState("employees")
  const [department, setDepartment] = useState("")
  const [position, setPosition] = useState("")
  const [salaryMin, setSalaryMin] = useState("")
  const [salaryMax, setSalaryMax] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [results, setResults] = useState(queryResults)

  const handleSearch = () => {
    // Simulate filtering logic
    let filtered = queryResults

    if (department) {
      filtered = filtered.filter((emp) => emp.departamento.toLowerCase().includes(department.toLowerCase()))
    }

    if (position) {
      filtered = filtered.filter((emp) => emp.puesto.toLowerCase().includes(position.toLowerCase()))
    }

    if (salaryMin) {
      filtered = filtered.filter((emp) => emp.salario >= Number.parseInt(salaryMin))
    }

    if (salaryMax) {
      filtered = filtered.filter((emp) => emp.salario <= Number.parseInt(salaryMax))
    }

    setResults(filtered)
  }

  const clearFilters = () => {
    setQueryType("employees")
    setDepartment("")
    setPosition("")
    setSalaryMin("")
    setSalaryMax("")
    setDateFrom("")
    setDateTo("")
    setResults(queryResults)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Search className="w-8 h-8 text-indigo-600" />
            <span>Consultas Avanzadas</span>
          </h1>
          <p className="text-muted-foreground">Realiza consultas personalizadas sobre empleados y transacciones</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Download className="w-4 h-4 mr-2" />
          Exportar Resultados
        </Button>
      </div>

      {/* Query Builder */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-indigo-600" />
            <span>Constructor de Consultas</span>
          </CardTitle>
          <CardDescription>Define los criterios de búsqueda para obtener información específica</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Query Type */}
          <div className="space-y-2">
            <Label htmlFor="queryType">Tipo de Consulta</Label>
            <Select value={queryType} onValueChange={setQueryType}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar tipo de consulta" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employees">Empleados por Criterios</SelectItem>
                <SelectItem value="transactions">Historial de Transacciones</SelectItem>
                <SelectItem value="payroll">Nómina por Departamento</SelectItem>
                <SelectItem value="salary-range">Empleados por Rango Salarial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Departamento</Label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los departamentos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="desarrollo">Desarrollo</SelectItem>
                  <SelectItem value="rrhh">Recursos Humanos</SelectItem>
                  <SelectItem value="finanzas">Finanzas</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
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
                  <SelectItem value="desarrollador">Desarrollador</SelectItem>
                  <SelectItem value="gerente">Gerente</SelectItem>
                  <SelectItem value="contador">Contador</SelectItem>
                  <SelectItem value="analista">Analista</SelectItem>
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

            <div className="space-y-2">
              <Label htmlFor="dateFrom">Fecha Desde</Label>
              <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateTo">Fecha Hasta</Label>
              <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button onClick={handleSearch} className="bg-indigo-600 hover:bg-indigo-700">
              <Search className="w-4 h-4 mr-2" />
              Ejecutar Consulta
            </Button>
            <Button variant="outline" onClick={clearFilters}>
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Queries */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <h3 className="font-semibold">Empleados por Depto</h3>
                <p className="text-sm text-muted-foreground">Ver empleados agrupados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="font-semibold">Salarios Altos</h3>
                <p className="text-sm text-muted-foreground">Empleados +$80,000</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Calendar className="w-8 h-8 text-purple-600" />
              <div>
                <h3 className="font-semibold">Transacciones Mes</h3>
                <p className="text-sm text-muted-foreground">Actividad reciente</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Building2 className="w-8 h-8 text-orange-600" />
              <div>
                <h3 className="font-semibold">Nómina por Área</h3>
                <p className="text-sm text-muted-foreground">Costos departamentales</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardTitle>Resultados de la Consulta</CardTitle>
          <CardDescription>{results.length} registros encontrados</CardDescription>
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
                <TableHead>Transacciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="font-mono">{employee.cedula}</TableCell>
                  <TableCell className="font-medium">{employee.nombre}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{employee.departamento}</Badge>
                  </TableCell>
                  <TableCell>{employee.puesto}</TableCell>
                  <TableCell className="font-mono">${employee.salario.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{employee.transacciones}</Badge>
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
