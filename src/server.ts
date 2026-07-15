import 'dotenv/config';
import express from 'express';
import { routes } from './routes';
import { errorHandling } from './middlewares/error-handling';

const port = process.env.PORT ? Number(process.env.PORT) : 3333;
const app = express();
app.use(express.json());
app.use(routes);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.use(errorHandling);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
