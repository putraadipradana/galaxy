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
  Package,
  Users,
  File,
  Banknote,
  Settings,
} from "lucide-react"
import { DashboardCommandWindow } from "./dashboard-command-window"

const data = {
  user: {
    name: "Loud",
    email: "tooloud@example.com",
    avatar: "/avatars/shadcn.jpg",
  },

  NavMenu: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <TerminalSquareIcon />,
    },
    {
      title: "Transactions",
      url: "/transactions",
      icon: <Banknote />,
    },
    {
      title: "Orders",
      url: "/orders",
      icon: <File />,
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
      title: "Settings",
      url: "/settings",
      icon: <Settings />,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="px-1.5 py-2 text-2xl font-black tracking-tight data-[slot=sidebar-menu-button]:p-1.5">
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
        <DashboardCommandWindow />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
