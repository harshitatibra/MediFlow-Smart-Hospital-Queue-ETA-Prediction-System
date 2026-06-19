const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  try {
    const user = await p.user.findUnique({ where: { email: 'doctor@demo.com' } });
    if (!user) {
      console.error('User not found');
      await p.$disconnect();
      process.exit(1);
    }

    await p.doctor.update({ where: { id: 'doctor-1' }, data: { userId: user.id } });
    console.log('Done - doctor linked to', user.email);
    await p.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    await p.$disconnect();
    process.exit(1);
  }
}

main();
