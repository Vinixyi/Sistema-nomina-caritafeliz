"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { Sidebar } from "@/components/sidebar"
import { EmployeesSection } from "@/components/sections/employees-section"
import { DepartmentsSection } from "@/components/sections/departments-section"
import { PositionsSection } from "@/components/sections/positions-section"
import { IncomeTypesSection } from "@/components/sections/income-types-section"
import { DeductionTypesSection } from "@/components/sections/deduction-types-section"
import { TransactionsSection } from "@/components/sections/transactions-section"
import { QueriesSection } from "@/components/sections/queries-section"
import { ReportsSection } from "@/components/sections/reports-section"

export function Dashboard() {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClientComponentClient()

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push("/login")
      } else {
        setLoading(false)
      }
    }
    checkSession()
  }, [supabase, router])

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>
  }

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
        return <EmployeesSection />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <main className="flex-1 overflow-auto">{renderSection()}</main>
    </div>
  )
}
