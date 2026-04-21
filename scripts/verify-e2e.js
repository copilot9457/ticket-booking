const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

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
  const email = `user${Date.now()}@example.com`;

  await request('/signup');
  await request('/signup', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `name=TestUser&email=${encodeURIComponent(email)}&password=Password123`,
  });

  const homeResponse = await request('/');
  const homeHtml = await homeResponse.text();
  const movieMatch = homeHtml.match(/\/movies\/([a-f0-9]{24})/);
  if (!movieMatch) {
    throw new Error('No movie found on home page');
  }

  const movieId = movieMatch[1];
  const bookPageResponse = await request(`/movies/${movieId}/book`);
  const bookPageHtml = await bookPageResponse.text();
  if (!bookPageHtml.includes('name="seats"')) {
    throw new Error('Booking page did not render seat inputs');
  }

  const bookingResponse = await request(`/movies/${movieId}/book`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'quantity=1&seats=A1',
  });

  const ticketPath = bookingResponse.headers.get('location');
  if (!ticketPath || !ticketPath.startsWith('/tickets/')) {
    throw new Error('Booking did not redirect to ticket page');
  }

  const ticketResponse = await request(ticketPath);
  const ticketHtml = await ticketResponse.text();
  if (!ticketHtml.includes('TKT-')) {
    throw new Error('Ticket page missing ticket code');
  }

  console.log(`E2E_OK movieId=${movieId} ticket=${ticketPath} user=${email}`);
}

run().catch((error) => {
  console.error(`E2E_FAIL ${error.message}`);
  process.exit(1);
});
