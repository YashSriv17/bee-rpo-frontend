import { http, HttpResponse } from 'msw';

const generateOrgCode = (orgName, entityType) => {
  if (!orgName) return "";
  if (entityType === "NOBE") return "NOBE";
  const words = orgName.trim().split(/\s+/);
  if (words.length === 1) return words[0].substring(0, 4).toUpperCase();
  return (
    words[0].substring(0, 2) + words[1].substring(0, 2)
  ).toUpperCase();
};

const generateTempUsername = (serial = "001") => {
  const date = new Date();
  return `TMP-${date.getFullYear()}${String(
    date.getMonth() + 1
  ).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}-${serial}`;
};

const generateRegistrationNumber = ({ state, orgCode, sectorCode, year, serial }) => {
  return `RCO-${state}-${orgCode}-${sectorCode}-${year}-${serial}`;
};

export const authHandlers = [
  http.post('/login', async ({ request }) => {
    const { username, password } = await request.json();

    if (username === 'souvik' && password === '123456') {
      return HttpResponse.json({ message: 'Login success', username }, { status: 200 });
    }

    return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }),

  http.post('/register', async ({ request }) => {
    const fields = await request.json();

    const registrationYear = new Date().getFullYear().toString().slice(-2);
    const organizationCode = generateOrgCode(fields.organizationName, fields.entityType);
    const temporaryUserName = generateTempUsername("001");
    const registrationNumber = generateRegistrationNumber({
      state: fields.state,
      orgCode: organizationCode,
      sectorCode: fields.sectorType,
      year: registrationYear,
      serial: "001"
    });

    return HttpResponse.json({
      message: 'Registered successfully',
      data: {
        registrationNumber,
        temporaryUserName,
      }
    },
      { status: 200 });
  }),
];
