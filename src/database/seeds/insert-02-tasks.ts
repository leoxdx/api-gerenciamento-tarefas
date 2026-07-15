import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('tasks').del();

  await knex('tasks').insert([
    {
      id: 1,
      title: 'Configurar ambiente do projeto',
      description: 'Instalar dependencias e configurar o banco de dados',
      status: 'done',
      priority: 'high',
      assigned_to: 1,
      created_by: 1,
    },
    {
      id: 2,
      title: 'Implementar autenticacao',
      description: 'Criar rotas de cadastro e login com JWT',
      status: 'in_progress',
      priority: 'high',
      assigned_to: 2,
      created_by: 1,
    },
    {
      id: 3,
      title: 'Escrever documentacao da API',
      description: null,
      status: 'pending',
      priority: 'medium',
      assigned_to: null,
      created_by: 1,
    },
  ]);
}
