import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Créer un admin
  const existingAdmin = await prisma.user.findFirst({ where: { role: Role.ADMIN } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await prisma.user.create({
      data: {
        email: 'admin@medicalai.com',
        password: hashedPassword,
        role: Role.ADMIN,
        profile: {
          create: {
            firstName: 'Super',
            lastName: 'Admin',
            phone: '00000000',
          },
        },
      },
    });
    console.log('✅ Admin créé: admin@medicalai.com / Admin123!');
  }

  // Créer des codes de vérification
  const existingCodes = await prisma.verificationCode.count();
  if (existingCodes === 0) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 365);
    await prisma.verificationCode.createMany({
      data: [
        { code: 'MED12345', type: 'LICENSE', expiresAt },
        { code: 'DOC98765', type: 'LICENSE', expiresAt },
        { code: 'CLINIC001', type: 'CLINIC', expiresAt },
        { code: 'SEC2024', type: 'CLINIC', expiresAt },
      ],
    });
    console.log('✅ Codes de test créés');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());