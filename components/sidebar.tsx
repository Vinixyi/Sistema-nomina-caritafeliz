"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import {
  Users,
  Building2,
  Briefcase,
  TrendingUp,
  TrendingDown,
  Receipt,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react"

const menuItems = [
  { icon: Users, label: "Empleados", id: "employees" },
  { icon: Building2, label: "Departamentos", id: "departments" },
  { icon: Briefcase, label: "Puestos", id: "positions" },
  { icon: TrendingUp, label: "Tipos de Ingresos", id: "income-types" },
  { icon: TrendingDown, label: "Tipos de Deducciones", id: "deduction-types" },
  { icon: Receipt, label: "Transacciones", id: "transactions" },
  { icon: Search, label: "Consultas", id: "queries" },
]

interface SidebarProps {
  activeSection?: string
  onSectionChange?: (section: string) => void
}

export function Sidebar({ activeSection = "dashboard", onSectionChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [userName, setUserName] = useState("")
  const supabase = createClientComponentClient()

  useEffect(() => {
    const getUserProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single()

        if (profile) {
          setUserName(profile.full_name)
        }
      }
    }

    getUserProfile()
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/login"
  }

  return (
    <div
      className={cn(
        "relative flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Receipt className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-sidebar-foreground">NóminaExpress</h1>
              <p className="text-xs text-sidebar-foreground/60">Sistema de Nóminas</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={activeSection === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                activeSection === item.id &&
                  "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90",
                isCollapsed && "px-2",
              )}
              onClick={() => onSectionChange?.(item.id)}
            >
              <item.icon className={cn("w-4 h-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && <span>{item.label}</span>}
            </Button>
          ))}
        </nav>
      </ScrollArea>

      {/* Footer usuario y logout */}
      <div className="p-4 border-t border-sidebar-border">
        {!isCollapsed && (
          <div className="mb-3 text-center">
            <p className="text-sm font-medium text-sidebar-foreground">{userName || "Usuario"}</p>
          </div>
        )}
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-red-500 hover:bg-red-500/10 hover:text-red-600",
            isCollapsed && "px-2",
          )}
          onClick={handleLogout}
        >
          <LogOut className={cn("w-4 h-4", !isCollapsed && "mr-3")} />
          {!isCollapsed && <span>Cerrar sesión</span>}
        </Button>
      </div>
    </div>
  )
}
