import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });


const processENV = process.env.TEST_ENV;
const env = processENV || 'dev'; // Default to 'prod' if TEST_ENV is not set
console.log(`Running tests in ${env} environment`);

const config = {
  apiUrl: 'https://conduit-api.bondaracademy.com/api',
  userEmail: 'kz@test.com',
  userPassword: 'tktest',
};

if (env === 'qa') {
  config.userEmail = 'pwtest@test.com';
  config.userPassword = 'Welcome2';
}
if (env === 'prod') {
  // if (!process.env.PROD_USERNAME || !process.env.PROD_PASSWORD) {
  //   throw new Error('PROD_USERNAME and PROD_PASSWORD must be set in .env file for production environment');
  // }
  config.userEmail = process.env.PROD_USERNAME as string;
  config.userPassword = process.env.PROD_PASSWORD as string;
}

export { config };
