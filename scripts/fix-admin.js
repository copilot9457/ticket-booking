require('dotenv').config();

const connectDB = require('../config/db');
const User = require('../models/User');

const parseAdminEmails = () => {
  if (!process.env.ADMIN_EMAILS) return [];
  return process.env.ADMIN_EMAILS
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
};

async function run() {
  const [adminEmail] = parseAdminEmails();
  if (!adminEmail) {
    throw new Error('No ADMIN_EMAILS configured in .env');
  }

  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.SEED_ADMIN_NAME || 'Admin';

  await connectDB();

  let user = await User.findOne({ email: adminEmail });

  if (!user) {
    user = await User.create({
      name,
      email: adminEmail,
      password,
      isAdmin: true,
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    user.isAdmin = true;
    user.password = password;
    await user.save();
    console.log(`Updated admin user and reset password: ${adminEmail}`);
  }

  console.log(`Admin login email: ${adminEmail}`);
  console.log(`Admin login password: ${password}`);
  process.exit(0);
}

run().catch((error) => {
  console.error(`Failed to fix admin user: ${error.message}`);
  process.exit(1);
});
