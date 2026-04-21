const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
const adminEmail = process.env.VERIFY_ADMIN_EMAIL || 'sridersingh987@gmail.com';
const adminPassword = process.env.VERIFY_ADMIN_PASSWORD || 'Admin@123';

let cookie = '';

function updateCookie(response) {
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    cookie = setCookie.split(';')[0];
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (cookie) {
    headers.cookie = cookie;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    redirect: 'manual',
  });

  updateCookie(response);
  return response;
}

async function run() {
  await request('/signin');
  await request('/signin', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `email=${encodeURIComponent(adminEmail)}&password=${encodeURIComponent(adminPassword)}`,
  });

  const homeResponse = await request('/');
  const homeHtml = await homeResponse.text();
  const hasAdminLink = homeHtml.includes('href="/admin"');

  const adminResponse = await request('/admin');
  if (adminResponse.status !== 200) {
    throw new Error(`Admin route returned status ${adminResponse.status}`);
  }

  const adminHtml = await adminResponse.text();
  if (!adminHtml.includes('Admin dashboard')) {
    throw new Error('Admin dashboard UI did not render');
  }

  console.log(`ADMIN_ROUTE_OK status=${adminResponse.status} navLink=${hasAdminLink}`);
}

run().catch((error) => {
  console.error(`ADMIN_ROUTE_FAIL ${error.message}`);
  process.exit(1);
});
