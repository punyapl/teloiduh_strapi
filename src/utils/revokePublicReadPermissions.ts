import type { Core } from '@strapi/strapi';

/**
 * Публичный каталог теперь читается только через backend. Прямой доступ
 * браузера к специалистам Strapi нужен был лишь старому предпросмотру.
 * API медиа также закрываем: иначе анонимно можно перечислить документы
 * черновиков. Статические файлы /uploads при этом продолжат открываться.
 */
export const PUBLIC_READ_PERMISSIONS_TO_REVOKE = Object.freeze([
  'api::specialist.specialist.find',
  'api::specialist.specialist.findOne',
  'plugin::upload.content-api.find',
  'plugin::upload.content-api.findOne',
]);

type PermissionRecord = {
  id: number;
  action: string;
};

type PublicRoleRecord = {
  id: number;
  permissions?: PermissionRecord[];
};

/**
 * Идемпотентно отзывает права при каждом запуске Strapi: это защищает
 * существующую БД и новые окружения, где плагин мог создать права заново.
 */
export async function revokePublicReadPermissions(
  strapi: Pick<Core.Strapi, 'db'>,
): Promise<number> {
  const roleQuery = strapi.db.query('plugin::users-permissions.role');
  const role = (await roleQuery.findOne({
    where: { type: 'public' },
    populate: ['permissions'],
  })) as PublicRoleRecord | null;

  if (!role || !Array.isArray(role.permissions)) return 0;

  const revoked = new Set(PUBLIC_READ_PERMISSIONS_TO_REVOKE);
  const permissionsToDelete = role.permissions.filter((permission) =>
    revoked.has(permission.action),
  );
  const permissionQuery = strapi.db.query('plugin::users-permissions.permission');

  await Promise.all(
    permissionsToDelete.map((permission) =>
      permissionQuery.delete({ where: { id: permission.id } }),
    ),
  );

  return permissionsToDelete.length;
}
