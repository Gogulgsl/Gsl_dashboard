import type { Knex } from 'knex';
import bcrypt from 'bcryptjs';

export async function seed(knex: Knex): Promise<void> {
  const existing = await knex('users').where({ username: 'admin' }).first();
  if (existing) return;

  const hash = await bcrypt.hash('gsl@2025', 10);
  await knex('users').insert({
    username: 'admin',
    password_hash: hash,
    role: 'admin',
  });
  console.log('[auth] admin user created');
}
