import { Role, getRoleDisplayName } from "@/lib/rbac"

interface RoleBadgeProps {
  role: Role
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const colorMap: Record<Role, string> = {
    [Role.SUPER_ADMIN]: "bg-black text-white dark:bg-white dark:text-black",
    [Role.ADMIN]: "bg-gray-800 text-white dark:bg-gray-200 dark:text-black",
    [Role.MANAGER]: "bg-gray-600 text-white dark:bg-gray-400 dark:text-black",
    [Role.USER]: "bg-gray-400 text-white dark:bg-gray-600 dark:text-white",
    [Role.VIEWER]: "bg-gray-300 text-black dark:bg-gray-700 dark:text-white",
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorMap[role]}`}>
      {getRoleDisplayName(role)}
    </span>
  )
}
