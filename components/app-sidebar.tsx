"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  TerminalSquareIcon,
  SettingsIcon,
  HandCoins,
  Package,
  Users,
  LayoutList,
  Truck,
} from "lucide-react"
import { DashboardCommandWindow } from "./dashboard-command-window"

const data = {
  user: {
    name: "Loud",
    email: "tooloud@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  
   NavMenu : [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <TerminalSquareIcon />,
    },
    {
      title: "Orders",
      url: "/orders",
      icon: <Package />,
    },
    {
      title: "Transactions",
      url: "/transactions",
      icon: <HandCoins />,
    },
    {
      title: "Products",
      url: "/products",
      icon: <Package />,
    },
    {
      title: "Customers",
      url: "/customers",
      icon: <Users />,
    },
    {
      title: "Vehicles",
      url: "/vehicless",
      icon: <Truck />,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: <SettingsIcon />,
    },
  ]
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div
              className="data-[slot=sidebar-menu-button]:p-1.5 tracking-tight px-1.5 py-2 font-black text-2xl"
            >
              Galaxy
              <span className="text-[#00C8B3]">.</span>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.NavMenu} />
      </SidebarContent>
      <SidebarFooter>
        <DashboardCommandWindow/>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}