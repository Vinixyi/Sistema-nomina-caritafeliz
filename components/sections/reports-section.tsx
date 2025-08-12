"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Download, Calendar, TrendingUp, Users, Building2, DollarSign, Printer } from "lucide-react"

// Mock data for reports
const payrollByDepartment = [
  {
    departamento: "Desarrollo",
    empleados: 15,
    salarioBase: 1275000,
    ingresos: 150000,
    deducciones: 127500,
    neto: 1297500,
  },
  {
    departamento: "Recursos Humanos",
    empleados: 8,
    salarioBase: 760000,
    ingresos: 80000,
    deducciones: 76000,
    neto: 764000,
  },
  {
    departamento: "Finanzas",
    empleados: 12,
    salarioBase: 840000,
    ingresos: 100000,
    deducciones: 84000,
    neto: 856000,
  },
  {
    departamento: "Marketing",
    empleados: 10,
    salarioBase: 700000,
    ingresos: 90000,
    deducciones: 70000,
    neto: 720000,
  },
]

const reportTemplates = [
  {
    id: 1,
    name: "Nómina por Departamento",
    description: "Reporte detallado de nómina agrupado por departamento",
    icon: Building2,
    color: "blue",
  },
  {
    id: 2,
    name: "Reporte Individual de Empleado",
    description: "Detalle de transacciones de un empleado específico",
    icon: Users,
    color: "green",
  },
  {
    id: 3,
    name: "Resumen Mensual de Nómina",
    description: "Consolidado mensual de ingresos y deducciones",
    icon: Calendar,
    color: "purple",
  },
  {
    id: 4,
    name: "Análisis de Costos por Puesto",
    description: "Análisis de costos laborales por tipo de puesto",
    icon: TrendingUp,
    color: "orange",
  },
]

export function ReportsSection() {
  const [selectedReport, setSelectedReport] = useState("")
  const [selectedPeriod, setSelectedPeriod] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("")

  const getColorClasses = (color: string) => {
    const colors = {
      blue: "text-blue-600 bg-blue-50 border-blue-200",
      green: "text-green-600 bg-green-50 border-green-200",
      purple: "text-purple-600 bg-purple-50 border-purple-200",
      orange: "text-orange-600 bg-orange-50 border-orange-200",
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  const totalEmployees = payrollByDepartment.reduce((sum, dept) => sum + dept.empleados, 0)
  const totalPayroll = payrollByDepartment.reduce((sum, dept) => sum + dept.neto, 0)
  const totalDeductions = payrollByDepartment.reduce((sum, dept) => sum + dept.deducciones, 0)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <FileText className="w-8 h-8 text-slate-600" />
            <span>Reportes</span>
          </h1>
          <p className="text-muted-foreground">Genera reportes detallados de nómina y empleados</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
          <Button className="bg-slate-600 hover:bg-slate-700">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>

      {/* Report Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportTemplates.map((template) => (
          <Card
            key={template.id}
            className={`cursor-pointer hover:shadow-lg transition-shadow border-2 ${getColorClasses(template.color)}`}
          >
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <template.icon className="w-12 h-12" />
                <div>
                  <h3 className="font-semibold text-lg">{template.name}</h3>
                  <p className="text-sm opacity-80 mt-2">{template.description}</p>
                </div>
                <Button size="sm" variant="outline" className="w-full bg-transparent">
                  Generar Reporte
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Configuración de Reporte</CardTitle>
          <CardDescription>Personaliza los parámetros del reporte a generar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de Reporte</label>
              <Select value={selectedReport} onValueChange={setSelectedReport}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar reporte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="payroll-dept">Nómina por Departamento</SelectItem>
                  <SelectItem value="employee-detail">Detalle de Empleado</SelectItem>
                  <SelectItem value="monthly-summary">Resumen Mensual</SelectItem>
                  <SelectItem value="cost-analysis">Análisis de Costos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Período</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-month">Mes Actual</SelectItem>
                  <SelectItem value="last-month">Mes Anterior</SelectItem>
                  <SelectItem value="quarter">Trimestre</SelectItem>
                  <SelectItem value="year">Año Completo</SelectItem>
                  <SelectItem value="custom">Período Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Departamento</label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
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
          </div>

          <div className="flex space-x-4">
            <Button className="bg-slate-600 hover:bg-slate-700">
              <FileText className="w-4 h-4 mr-2" />
              Generar Reporte
            </Button>
            <Button variant="outline">Vista Previa</Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Empleados</CardTitle>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{totalEmployees}</div>
            <p className="text-xs text-blue-600 dark:text-blue-400">Activos en nómina</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">Nómina Total</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              ${totalPayroll.toLocaleString()}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400">Pago neto mensual</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 border-red-200 dark:border-red-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700 dark:text-red-300">Total Deducciones</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900 dark:text-red-100">${totalDeductions.toLocaleString()}</div>
            <p className="text-xs text-red-600 dark:text-red-400">Deducciones mensuales</p>
          </CardContent>
        </Card>
      </div>

      {/* Sample Report: Payroll by Department */}
      <Card>
        <CardHeader>
          <CardTitle>Reporte: Nómina por Departamento</CardTitle>
          <CardDescription>Enero 2024 - Desglose detallado por departamento</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Departamento</TableHead>
                <TableHead>Empleados</TableHead>
                <TableHead>Salario Base</TableHead>
                <TableHead>Ingresos Adicionales</TableHead>
                <TableHead>Deducciones</TableHead>
                <TableHead>Neto a Pagar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrollByDepartment.map((dept, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{dept.departamento}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{dept.empleados}</Badge>
                  </TableCell>
                  <TableCell className="font-mono">${dept.salarioBase.toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-green-600">+${dept.ingresos.toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-red-600">-${dept.deducciones.toLocaleString()}</TableCell>
                  <TableCell className="font-mono font-bold">${dept.neto.toLocaleString()}</TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell>TOTAL</TableCell>
                <TableCell>
                  <Badge>{totalEmployees}</Badge>
                </TableCell>
                <TableCell className="font-mono">
                  ${payrollByDepartment.reduce((sum, dept) => sum + dept.salarioBase, 0).toLocaleString()}
                </TableCell>
                <TableCell className="font-mono text-green-600">
                  +${payrollByDepartment.reduce((sum, dept) => sum + dept.ingresos, 0).toLocaleString()}
                </TableCell>
                <TableCell className="font-mono text-red-600">-${totalDeductions.toLocaleString()}</TableCell>
                <TableCell className="font-mono font-bold text-lg">${totalPayroll.toLocaleString()}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
