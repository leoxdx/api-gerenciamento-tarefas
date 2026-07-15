import type { Knex } from 'knex';
import bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
  await knex('users').del();

  const password_hash = await bcrypt.hash('123456', 8);

  await knex('users').insert([
    { id: 1, name: 'Admin', email: 'admin@example.com', password_hash },
    { id: 2, name: 'Maria Silva', email: 'maria@example.com', password_hash },
  ]);
}
