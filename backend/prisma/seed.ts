import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding MediFlow database...');

  // Demo Users
  const hashedPw = await bcrypt.hash('demo123', 12);

  const patient = await prisma.user.upsert({
    where: { email: 'patient@demo.com' },
    update: {},
    create: { name: 'Ravi Kumar', email: 'patient@demo.com', password: hashedPw, role: 'PATIENT', phone: '+91 98765 43210' },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: { name: 'Kavitha Nair', email: 'admin@demo.com', password: hashedPw, role: 'ADMIN', phone: '+91 99887 76655' },
  });

  const doctorUser = await prisma.user.upsert({
    where: { email: 'doctor@demo.com' },
    update: {},
    create: { name: 'Dr. Priya Mehta', email: 'doctor@demo.com', password: hashedPw, role: 'DOCTOR', phone: '+91 91122 33445' },
  });

  // Hospital
  const hospital1 = await prisma.hospital.upsert({
    where: { id: 'hospital-1' },
    update: {},
    create: {
      id: 'hospital-1',
      name: 'Apollo Hospitals',
      description: 'A premier multi-specialty hospital with state-of-the-art facilities and world-class care.',
      address: '21 Greams Lane, Off Greams Road',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600006',
      phone: '+91 44 2829 3333',
      email: 'info@apollohospitals.com',
      website: 'https://www.apollohospitals.com',
      latitude: 13.0604,
      longitude: 80.2496,
      rating: 4.8,
      adminId: admin.id,
    },
  });

  const hospital2 = await prisma.hospital.upsert({
    where: { id: 'hospital-2' },
    update: {},
    create: {
      id: 'hospital-2',
      name: 'Fortis Healthcare',
      description: 'Leading hospital chain with cutting-edge technology and compassionate healthcare professionals.',
      address: 'Sector B, Pocket 1, Aruna Asaf Ali Marg',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110070',
      phone: '+91 11 4277 6222',
      email: 'query@fortishealthcare.com',
      website: 'https://www.fortishealthcare.com',
      latitude: 28.5355,
      longitude: 77.3910,
      rating: 4.7,
    },
  });

  const hospital3 = await prisma.hospital.upsert({
    where: { id: 'hospital-3' },
    update: {},
    create: {
      id: 'hospital-3',
      name: 'Narayana Health',
      description: 'Affordable high-quality healthcare. Specialists in cardiac, ortho, and oncology.',
      address: '258/A, Bommasandra Industrial Area',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560099',
      phone: '+91 80 7122 2200',
      email: 'info@narayanahealth.org',
      website: 'https://www.narayanahealth.org',
      latitude: 12.8339,
      longitude: 77.6775,
      rating: 4.6,
    },
  });

  // Doctors
  const doctors = [
    {
      id: 'doctor-1',
      name: 'Dr. Priya Mehta',
      specialization: 'Cardiology',
      experience: 14,
      qualification: 'MBBS, MD (Cardiology), DM',
      bio: 'Senior cardiologist with expertise in interventional cardiology and heart failure management.',
      avgConsultationTime: 20,
      consultationFee: 800,
      rating: 4.9,
      hospitalId: hospital1.id,
      userId: doctorUser.id,
      isAvailable: true,
      queueActive: true,
    },
    {
      id: 'doctor-2',
      name: 'Dr. Arun Sharma',
      specialization: 'Orthopedics',
      experience: 10,
      qualification: 'MBBS, MS (Ortho), Fellowship in Joint Replacement',
      bio: 'Orthopedic surgeon specializing in knee and hip replacements, sports injuries.',
      avgConsultationTime: 15,
      consultationFee: 700,
      rating: 4.7,
      hospitalId: hospital1.id,
      isAvailable: true,
      queueActive: false,
    },
    {
      id: 'doctor-3',
      name: 'Dr. Sunita Rao',
      specialization: 'Dermatology',
      experience: 8,
      qualification: 'MBBS, MD (Dermatology)',
      bio: 'Dermatologist with expertise in cosmetic procedures, acne, and skin cancer screening.',
      avgConsultationTime: 12,
      consultationFee: 600,
      rating: 4.6,
      hospitalId: hospital1.id,
      isAvailable: true,
      queueActive: true,
    },
    {
      id: 'doctor-4',
      name: 'Dr. Vikram Singh',
      specialization: 'Neurology',
      experience: 16,
      qualification: 'MBBS, MD (Neurology), DM (Neuro)',
      bio: 'Neurologist specializing in epilepsy, stroke management, and movement disorders.',
      avgConsultationTime: 25,
      consultationFee: 900,
      rating: 4.8,
      hospitalId: hospital2.id,
      isAvailable: true,
      queueActive: false,
    },
    {
      id: 'doctor-5',
      name: 'Dr. Meera Krishnan',
      specialization: 'Pediatrics',
      experience: 11,
      qualification: 'MBBS, MD (Pediatrics), Fellowship in Neonatology',
      bio: 'Pediatrician with special interest in newborn care and childhood vaccinations.',
      avgConsultationTime: 15,
      consultationFee: 600,
      rating: 4.9,
      hospitalId: hospital2.id,
      isAvailable: true,
      queueActive: true,
    },
    {
      id: 'doctor-6',
      name: 'Dr. Rajesh Patel',
      specialization: 'Gastroenterology',
      experience: 12,
      qualification: 'MBBS, MD (Medicine), DM (Gastroenterology)',
      bio: 'Gastroenterologist expert in endoscopy, liver disease, and IBD management.',
      avgConsultationTime: 20,
      consultationFee: 750,
      rating: 4.7,
      hospitalId: hospital3.id,
      isAvailable: true,
      queueActive: false,
    },
    {
      id: 'doctor-7',
      name: 'Dr. Ananya Iyer',
      specialization: 'General Physician',
      experience: 6,
      qualification: 'MBBS, PGDM',
      bio: 'General physician offering comprehensive primary care for all age groups.',
      avgConsultationTime: 10,
      consultationFee: 400,
      rating: 4.5,
      hospitalId: hospital3.id,
      isAvailable: true,
      queueActive: true,
    },
    {
      id: 'doctor-8',
      name: 'Dr. Suresh Nambiar',
      specialization: 'Ophthalmology',
      experience: 18,
      qualification: 'MBBS, MS (Ophthalmology), FRCS',
      bio: 'Eye surgeon with expertise in cataract, LASIK, and retinal disorders.',
      avgConsultationTime: 15,
      consultationFee: 650,
      rating: 4.8,
      hospitalId: hospital1.id,
      isAvailable: false,
      queueActive: false,
    },
  ];

  for (const doc of doctors) {
    await prisma.doctor.upsert({
      where: { id: doc.id },
      update: {},
      create: doc,
    });
  }

  // Schedules for a few doctors
  const scheduleData = [
    { doctorId: 'doctor-1', dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotDuration: 20 },
    { doctorId: 'doctor-1', dayOfWeek: 2, startTime: '09:00', endTime: '17:00', slotDuration: 20 },
    { doctorId: 'doctor-1', dayOfWeek: 3, startTime: '09:00', endTime: '13:00', slotDuration: 20 },
    { doctorId: 'doctor-1', dayOfWeek: 4, startTime: '14:00', endTime: '18:00', slotDuration: 20 },
    { doctorId: 'doctor-1', dayOfWeek: 5, startTime: '09:00', endTime: '17:00', slotDuration: 20 },
    { doctorId: 'doctor-3', dayOfWeek: 1, startTime: '10:00', endTime: '16:00', slotDuration: 12 },
    { doctorId: 'doctor-3', dayOfWeek: 3, startTime: '10:00', endTime: '16:00', slotDuration: 12 },
    { doctorId: 'doctor-3', dayOfWeek: 5, startTime: '10:00', endTime: '14:00', slotDuration: 12 },
  ];

  for (const s of scheduleData) {
    await prisma.schedule.create({ data: s }).catch(() => {});
  }

  // Sample appointments + queue entries for doctor-1 (today)
  const today = new Date();
  today.setHours(9, 0, 0, 0);

  for (let i = 1; i <= 5; i++) {
    const apptTime = new Date(today);
    apptTime.setMinutes(apptTime.getMinutes() + (i - 1) * 20);

    const appt = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: 'doctor-1',
        appointmentDate: apptTime,
        queueToken: i,
        status: i === 1 ? 'IN_PROGRESS' : i <= 2 ? 'COMPLETED' : 'CONFIRMED',
        estimatedTime: new Date(apptTime.getTime() + i * 20 * 60000),
      },
    }).catch(() => null);

    if (appt) {
      await prisma.queueEntry.create({
        data: {
          appointmentId: appt.id,
          position: i,
          status: i === 1 ? 'IN_CONSULTATION' : i <= 2 ? 'COMPLETED' : 'WAITING',
          actualStartTime: i <= 2 ? new Date(apptTime.getTime() - 5 * 60000) : undefined,
          actualEndTime: i <= 2 ? apptTime : undefined,
        },
      }).catch(() => {});
    }
  }

  // Update doctor-1 current token
  await prisma.doctor.update({
    where: { id: 'doctor-1' },
    data: { currentToken: 3 },
  });

  console.log('✅ Seed complete!');
  console.log('\n📋 Demo credentials:');
  console.log('   Patient:  patient@demo.com / demo123');
  console.log('   Doctor:   doctor@demo.com  / demo123');
  console.log('   Admin:    admin@demo.com   / demo123\n');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
