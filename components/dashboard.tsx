"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sidebar } from "@/components/sidebar"
import { EmployeesSection } from "@/components/sections/employees-section"
import { DepartmentsSection } from "@/components/sections/departments-section"
import { PositionsSection } from "@/components/sections/positions-section"
import { IncomeTypesSection } from "@/components/sections/income-types-section"
import { DeductionTypesSection } from "@/components/sections/deduction-types-section"
import { TransactionsSection } from "@/components/sections/transactions-section"
import { QueriesSection } from "@/components/sections/queries-section"
import { ReportsSection } from "@/components/sections/reports-section"
import { Users, Building2, Briefcase, Receipt, DollarSign, Calendar } from "lucide-react"

export function Dashboard() {
  const [activeSection, setActiveSection] = useState("dashboard")

  const renderSection = () => {
    switch (activeSection) {
      case "employees":
        return <EmployeesSection />
      case "departments":
        return <DepartmentsSection />
      case "positions":
        return <PositionsSection />
      case "income-types":
        return <IncomeTypesSection />
      case "deduction-types":
        return <DeductionTypesSection />
      case "transactions":
        return <TransactionsSection />
      case "queries":
        return <QueriesSection />
      case "reports":
        return <ReportsSection />
      default:
        return <DashboardHome />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <main className="flex-1 overflow-auto">{renderSection()}</main>
    </div>
  )
}

function DashboardHome() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Bienvenido al sistema de gestión de nóminas</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-green-600 border-green-200">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Sistema Activo
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Empleados</CardTitle>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">1,234</div>
            <p className="text-xs text-blue-600 dark:text-blue-400">+12% desde el mes pasado</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">Departamentos</CardTitle>
            <Building2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">24</div>
            <p className="text-xs text-green-600 dark:text-green-400">+2 nuevos este mes</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">Nómina Mensual</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">$2.4M</div>
            <p className="text-xs text-purple-600 dark:text-purple-400">+5.2% vs mes anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">
              Transacciones Hoy
            </CardTitle>
            <Receipt className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">156</div>
            <p className="text-xs text-orange-600 dark:text-orange-400">+23 desde ayer</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Acciones Rápidas</span>
            </CardTitle>
            <CardDescription>Gestiona los elementos más importantes del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start bg-transparent" variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Agregar Nuevo Empleado
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              <Receipt className="w-4 h-4 mr-2" />
              Registrar Transacción
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              <Building2 className="w-4 h-4 mr-2" />
              Crear Departamento
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              <Briefcase className="w-4 h-4 mr-2" />
              Definir Nuevo Puesto
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-green-600" />
              <span>Actividad Reciente</span>
            </CardTitle>
            <CardDescription>Últimas acciones realizadas en el sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Empleado agregado</p>
                <p className="text-xs text-muted-foreground">Juan Pérez - Desarrollo</p>
              </div>
              <span className="text-xs text-muted-foreground">Hace 2h</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Transacción procesada</p>
                <p className="text-xs text-muted-foreground">Pago de nómina - Diciembre</p>
              </div>
              <span className="text-xs text-muted-foreground">Hace 4h</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Reporte generado</p>
                <p className="text-xs text-muted-foreground">Nómina por departamento</p>
              </div>
              <span className="text-xs text-muted-foreground">Hace 6h</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
