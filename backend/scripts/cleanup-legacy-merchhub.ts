import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Находим всех пользователей со старыми почтами merchhub.com
  const legacyUsers = await prisma.user.findMany({
    where: {
      email: {
        endsWith: '@merchhub.com',
        mode: 'insensitive',
      },
    },
    select: { id: true, email: true },
  });

  if (!legacyUsers.length) {
    console.log('No legacy @merchhub.com users found.');
    return;
  }

  console.log('Deleting legacy users:', legacyUsers.map((u) => u.email));

  const legacyIds = legacyUsers.map((u) => u.id);

  // Сначала удаляем бренды, привязанные к этим пользователям,
  // а затем самих пользователей
  await prisma.$transaction([
    prisma.brand.deleteMany({
      where: { ownerId: { in: legacyIds } },
    }),
    prisma.user.deleteMany({
      where: { id: { in: legacyIds } },
    }),
  ]);

  console.log('Legacy @merchhub.com users and their brands removed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

