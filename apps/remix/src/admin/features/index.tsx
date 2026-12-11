import {
  ShieldUser as AdminIcon,
  Database as CacheIcon,
  SquarePen as EditorIcon,
  HardDrive as StorageIcon,
  ScrollText as LogsIcon,
  LogOut as LogoutIcon,
  Settings as SettingsIcon,
  SquareTerminal as GraphQLIcon,
} from "lucide-react";

import AdminRegistry from "./registry";
import type { AdminAction, AdminApp } from "./types";

export { AdminAction, AdminApp as AdminAppProps, AdminIcon };

export enum AdminAppId {
  Editor = "editor",
  Settings = "settings",
  Cache = "cache",
  Storage = "storage",
  GraphQL = "graphql",
  Logs = "logs",
}

export const adminRegistry = new AdminRegistry<AdminAppId>({
  adminBasePath: "/admin",
})
  .registerApp(AdminAppId.Editor, {
    title: "Editor",
    icon: <EditorIcon />,
  })
  .registerApp(AdminAppId.Settings, {
    title: "Settings",
    icon: <SettingsIcon />,
  })
  .registerApp(AdminAppId.Cache, {
    title: "Cache",
    icon: <CacheIcon />,
  })
  .registerApp(AdminAppId.Storage, {
    title: "Storage",
    icon: <StorageIcon />,
  })
  .registerApp(AdminAppId.GraphQL, {
    title: "GraphQL",
    icon: <GraphQLIcon />,
  })
  .registerApp(AdminAppId.Logs, {
    title: "Logs",
    icon: <LogsIcon />,
  })
  .registerAction({
    id: "logout",
    title: "Logout",
    icon: <LogoutIcon />,
    linkPath: "/logout",
  });
